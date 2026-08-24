import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id: pollId } = await params;
    const { optionId } = await request.json();

    // Check if user already voted
    const existingVote = await prisma.pollVote.findUnique({
      where: {
        pollId_userId: {
          pollId,
          userId: session.user.id,
        }
      }
    });

    if (existingVote) {
      return NextResponse.json({ error: "You have already voted on this poll" }, { status: 400 });
    }

    const vote = await prisma.pollVote.create({
      data: {
        pollId,
        optionId,
        userId: session.user.id,
      }
    });
    
    return NextResponse.json(vote, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to cast vote" }, { status: 500 });
  }
}
