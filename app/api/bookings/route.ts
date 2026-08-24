import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");
    const amenityId = searchParams.get("amenityId");

    const where: any = {};
    if (date) where.date = date;
    if (amenityId) where.amenityId = amenityId;
    if (session.user.role === "RESIDENT") {
      // Resident can only view their own bookings, or we could let them view all for a specific date to prevent double booking.
      // But let's return all confirmed bookings for a date so they know it's booked.
      where.status = "CONFIRMED";
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        user: { select: { name: true, email: true } },
        amenity: { select: { name: true } },
      },
      orderBy: { startTime: "asc" },
    });

    return NextResponse.json(bookings);
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "RESIDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const { amenityId, date, startTime, endTime } = body;

    // Optional: add logic here to check if the slot is already booked for this amenity
    const existing = await prisma.booking.findFirst({
      where: {
        amenityId,
        date,
        status: "CONFIRMED",
        OR: [
          { startTime: { lte: startTime }, endTime: { gt: startTime } },
          { startTime: { lt: endTime }, endTime: { gte: endTime } },
          { startTime: { gte: startTime }, endTime: { lte: endTime } }
        ]
      }
    });

    if (existing) {
      return NextResponse.json({ error: "Slot already booked" }, { status: 400 });
    }

    const booking = await prisma.booking.create({
      data: {
        userId: session.user.id,
        amenityId,
        date,
        startTime,
        endTime,
      },
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
