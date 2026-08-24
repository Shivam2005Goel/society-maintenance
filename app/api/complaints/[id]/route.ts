import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true } },
        history: {
          orderBy: { createdAt: "desc" }
        }
      }
    });

    if (!complaint) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Restrict resident access to only their own complaints
    if (session.user.role === "RESIDENT" && complaint.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(complaint);
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status, priority, note } = body;

    const existingComplaint = await prisma.complaint.findUnique({
      where: { id },
      include: { user: true }
    });

    if (!existingComplaint) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const dataToUpdate: any = {};
    let statusChanged = false;

    if (status && status !== existingComplaint.status) {
      dataToUpdate.status = status;
      statusChanged = true;
    }
    
    if (priority && priority !== existingComplaint.priority) {
      dataToUpdate.priority = priority;
    }

    const updatedComplaint = await prisma.complaint.update({
      where: { id },
      data: {
        ...dataToUpdate,
        history: {
          create: {
            status: status || existingComplaint.status,
            note: note || (statusChanged ? `Status updated to ${status}` : "Details updated"),
            actorId: session.user.id,
            actorName: session.user.name || "Admin",
          }
        }
      },
      include: {
        user: true,
        history: {
          orderBy: { createdAt: "desc" }
        }
      }
    });

    if (statusChanged) {
      await sendEmail({
        to: existingComplaint.user.email,
        subject: `Complaint Status Updated: ${existingComplaint.title}`,
        html: `
          <h3>Your complaint status has changed!</h3>
          <p><strong>Complaint:</strong> ${existingComplaint.title}</p>
          <p><strong>New Status:</strong> ${status}</p>
          ${note ? `<p><strong>Admin Note:</strong> ${note}</p>` : ''}
          <br/>
          <p>You can check the full history on your dashboard.</p>
        `,
      });
    }

    return NextResponse.json(updatedComplaint);
  } catch (error) {
    console.error("Error updating complaint:", error);
    return NextResponse.json({ error: "Failed to update complaint" }, { status: 500 });
  }
}
