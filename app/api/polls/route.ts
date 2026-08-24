import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const polls = await prisma.poll.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        options: {
          include: { _count: { select: { votes: true } } }
        },
        votes: session.user.role === "RESIDENT" ? {
          where: { userId: session.user.id }
        } : false, // Only include votes for current user if resident, to check if they voted
      }
    });
    return NextResponse.json(polls);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch polls" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const poll = await prisma.poll.create({
      data: {
        question: body.question,
        options: {
          create: body.options.map((text: string) => ({ text }))
        }
      },
      include: { options: true }
    });
    return NextResponse.json(poll, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create poll" }, { status: 500 });
  }
}
