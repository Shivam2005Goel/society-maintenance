import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { ComplaintCard } from "@/components/complaint-card";
import Link from "next/link";
import { Filter } from "lucide-react";

export default async function AdminComplaintsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; category?: string; sort?: string }>;
}) {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  const { status, category, sort } = await searchParams;

  const where: any = {};
  if (status && status !== "ALL") where.status = status;
  if (category && category !== "ALL") where.category = category;

  const complaints = await prisma.complaint.findMany({
    where,
    include: {
      user: { select: { name: true } },
    },
    orderBy: [
      { isOverdue: "desc" }, // Overdue always at the top!
      { createdAt: sort === "asc" ? "asc" : "desc" },
    ]
  });

  // Get distinct categories for filter
  const categories = ["ALL", "Plumbing", "Electrical", "Carpentry", "Cleaning", "Security", "Other"];

  return (
    <div className="max-w-7xl mx-auto p-6 w-full">
      <h1 className="text-3xl font-bold text-slate-900 mb-6">Manage Complaints</h1>
      
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-2 text-slate-700 font-medium w-full md:w-auto">
          <Filter className="w-5 h-5" /> Filters
        </div>
        
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <form className="flex flex-wrap gap-3 w-full md:w-auto items-center">
            <select 
              name="status" 
              defaultValue={status || "ALL"}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Status</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
            </select>
            
            <select 
              name="category" 
              defaultValue={category || "ALL"}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500"
            >
              {categories.map(c => <option key={c} value={c}>{c === "ALL" ? "All Categories" : c}</option>)}
            </select>

            <select 
              name="sort" 
              defaultValue={sort || "desc"}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>

            <button type="submit" className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-1.5 rounded-md text-sm font-medium transition-colors">
              Apply
            </button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {complaints.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
            No complaints found matching the criteria.
          </div>
        ) : (
          complaints.map(complaint => (
            <ComplaintCard key={complaint.id} complaint={complaint} href={`/admin/complaints/${complaint.id}`} />
          ))
        )}
      </div>
    </div>
  );
}
