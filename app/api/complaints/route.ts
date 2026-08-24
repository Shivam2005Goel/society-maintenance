import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { sendEmail } from "@/lib/email";
import { differenceInDays } from "date-fns";

// Ensure Overdue Status
async function checkOverdue(complaints: any[]) {
  const threshold = parseInt(process.env.OVERDUE_DAYS_THRESHOLD || "2", 10);
  const now = new Date();
  
  for (const complaint of complaints) {
    if (complaint.status !== "RESOLVED" && !complaint.isOverdue) {
      const daysOpen = differenceInDays(now, new Date(complaint.createdAt));
      if (daysOpen >= threshold) {
        await prisma.complaint.update({
          where: { id: complaint.id },
          data: { isOverdue: true }
        });
        complaint.isOverdue = true;
      }
    } else if (complaint.status === "RESOLVED" && complaint.isOverdue) {
       await prisma.complaint.update({
          where: { id: complaint.id },
          data: { isOverdue: false }
        });
        complaint.isOverdue = false;
    }
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const category = searchParams.get("category");
    const date = searchParams.get("date"); // 'asc' or 'desc'

    // Admin sees all, Resident sees only their own
    const where: any = {};
    if (session.user.role === "RESIDENT") {
      where.userId = session.user.id;
    }

    if (status) where.status = status;
    if (category) where.category = category;

    const complaints = await prisma.complaint.findMany({
      where,
      include: {
        user: { select: { name: true, email: true } },
      },
      orderBy: {
        createdAt: date === "asc" ? "asc" : "desc",
      },
    });

    await checkOverdue(complaints);

    return NextResponse.json(complaints);
  } catch (error) {
    console.error("Error fetching complaints:", error);
    return NextResponse.json({ error: "Failed to fetch complaints" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const category = formData.get("category") as string;
    const photo = formData.get("photo") as File | null;

    if (!title || !description || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    let photoUrl = null;
    if (photo && photo.size > 0) {
      const bytes = await photo.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const ext = path.extname(photo.name);
      const filename = `${uuidv4()}${ext}`;
      
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      
      if (!supabaseUrl || !supabaseKey) {
         return NextResponse.json({ error: "Storage not configured properly." }, { status: 500 });
      }

      const { createClient } = require("@supabase/supabase-js");
      const supabase = createClient(supabaseUrl, supabaseKey);

      const { data, error } = await supabase.storage
        .from("complaints")
        .upload(filename, buffer, {
          contentType: photo.type || "image/jpeg",
          upsert: false
        });

      if (error) {
        console.error("Supabase upload error:", error);
        return NextResponse.json({ error: "Failed to upload photo" }, { status: 500 });
      }

      const { data: publicUrlData } = supabase.storage
        .from("complaints")
        .getPublicUrl(filename);
        
      photoUrl = publicUrlData.publicUrl;
    }

    const complaint = await prisma.complaint.create({
      data: {
        title,
        description,
        category,
        photoUrl,
        userId: session.user.id,
        status: "OPEN",
        priority: "LOW",
        history: {
          create: {
            status: "OPEN",
            note: "Complaint created",
            actorId: session.user.id,
            actorName: session.user.name || "Unknown",
          }
        }
      },
      include: {
        user: true,
      }
    });

    // Notify admins? Optional, but good.
    const admins = await prisma.user.findMany({
      where: { role: "ADMIN" },
      select: { email: true }
    });

    for (const admin of admins) {
      await sendEmail({
        to: admin.email,
        subject: `New Complaint: ${title}`,
        html: `<p>A new complaint has been raised by ${session.user.name}.</p><p>Title: ${title}</p><p>Category: ${category}</p>`,
      });
    }

    return NextResponse.json(complaint, { status: 201 });
  } catch (error) {
    console.error("Error creating complaint:", error);
    return NextResponse.json({ error: "Failed to create complaint" }, { status: 500 });
  }
}
