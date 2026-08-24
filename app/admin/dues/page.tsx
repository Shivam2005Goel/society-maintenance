import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import AdminDuesClient from "./client";

export default async function AdminDuesPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  const dues = await prisma.dues.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
    }
  });

  const residents = await prisma.user.findMany({
    where: { role: "RESIDENT" },
    select: { id: true, name: true, email: true }
  });

  return (
    <div className="max-w-7xl mx-auto p-6 w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Manage Maintenance Dues</h1>
          <p className="text-slate-500 mt-1">Assign dues to residents and track payments</p>
        </div>
      </div>
      
      <AdminDuesClient initialDues={dues} residents={residents} />
    </div>
  );
}
