import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");

    const where: any = {};
    if (session.user.role === "RESIDENT") {
      where.userId = session.user.id;
    }
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      where.expectedArrival = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    const visitors = await prisma.visitor.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, id: true } }
      }
    });
    return NextResponse.json(visitors);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch visitors" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const visitor = await prisma.visitor.create({
      data: {
        name: body.name,
        phone: body.phone,
        purpose: body.purpose,
        vehicleNumber: body.vehicleNumber || null,
        expectedArrival: body.expectedArrival ? new Date(body.expectedArrival) : null,
        status: session.user.role === "RESIDENT" ? "APPROVED" : "PENDING", // Pre-approved by resident
        userId: session.user.role === "RESIDENT" ? session.user.id : body.userId,
      },
    });
    return NextResponse.json(visitor, { status: 201 });
  } catch (error) {
    console.error("Failed to create visitor:", error);
    return NextResponse.json({ error: "Failed to create visitor" }, { status: 500 });
  }
}
