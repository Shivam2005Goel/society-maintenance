import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    
    const updateData: any = { status: body.status };
    if (body.status === "ENTERED") updateData.entryTime = new Date();
    if (body.status === "LEFT") updateData.exitTime = new Date();

    const visitor = await prisma.visitor.update({
      where: { id },
      data: updateData,
    });
    
    return NextResponse.json(visitor);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update visitor" }, { status: 500 });
  }
}
