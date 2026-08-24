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
    const userId = searchParams.get("userId");

    const where: any = {};
    
    // Residents can only see their own dues
    if (session.user.role === "RESIDENT") {
      where.userId = session.user.id;
    } else if (userId) {
      // Admin can filter by userId
      where.userId = userId;
    }

    const dues = await prisma.dues.findMany({
      where,
      include: {
        user: { select: { name: true, email: true } },
      },
      orderBy: { dueDate: "asc" },
    });

    return NextResponse.json(dues);
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const { userId, title, amount, dueDate } = body;

    let due;

    if (userId === "ALL") {
      // Assign due to all residents
      const residents = await prisma.user.findMany({ where: { role: "RESIDENT" } });
      const duesData = residents.map(r => ({
        userId: r.id,
        title,
        amount: parseFloat(amount),
        dueDate: new Date(dueDate),
      }));
      
      await prisma.dues.createMany({ data: duesData });
      due = { message: `Dues created for ${residents.length} residents` };
    } else {
      // Assign to single user
      due = await prisma.dues.create({
        data: {
          userId,
          title,
          amount: parseFloat(amount),
          dueDate: new Date(dueDate),
        },
      });
    }

    return NextResponse.json(due, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
