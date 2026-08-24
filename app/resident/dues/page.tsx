import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import ResidentDuesClient from "./client";

export default async function ResidentDuesPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "RESIDENT") {
    redirect("/login");
  }

  const dues = await prisma.dues.findMany({
    where: { userId: session.user.id },
    orderBy: { dueDate: "desc" },
  });

  return (
    <div className="max-w-4xl mx-auto p-6 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">My Dues</h1>
        <p className="text-slate-500 mt-1">Track your maintenance and utility payments</p>
      </div>
      
      <ResidentDuesClient initialDues={dues} />
    </div>
  );
}
