import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

export async function GET() {
  try {
    const notices = await prisma.notice.findMany({
      orderBy: [
        { isImportant: 'desc' },
        { createdAt: 'desc' }
      ],
    });
    return NextResponse.json(notices);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch notices" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { title, content, isImportant } = await req.json();

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content required" }, { status: 400 });
    }

    const notice = await prisma.notice.create({
      data: {
        title,
        content,
        isImportant: !!isImportant,
      },
    });

    if (isImportant) {
      // Send email to all residents
      const residents = await prisma.user.findMany({
        where: { role: "RESIDENT" },
        select: { email: true, name: true },
      });

      for (const resident of residents) {
        await sendEmail({
          to: resident.email,
          subject: `Important Notice: ${title}`,
          html: `
            <h2>Important Notice from Admin</h2>
            <h3>${title}</h3>
            <p>${content}</p>
            <br/>
            <p>Thanks,<br/>Society Admin</p>
          `,
        });
      }
    }

    return NextResponse.json(notice, { status: 201 });
  } catch (error) {
    console.error("Error creating notice:", error);
    return NextResponse.json({ error: "Failed to create notice" }, { status: 500 });
  }
}
