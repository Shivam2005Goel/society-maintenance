import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { StatusChart, CategoryChart } from "@/components/dashboard-charts";
import { AlertTriangle, ClipboardList, CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { differenceInDays } from "date-fns";

async function getDashboardStats() {
  const complaints = await prisma.complaint.findMany();
  
  // Update overdue status dynamically for dashboard accuracy
  const threshold = parseInt(process.env.OVERDUE_DAYS_THRESHOLD || "2", 10);
  const now = new Date();
  for (const complaint of complaints) {
    if (complaint.status !== "RESOLVED" && !complaint.isOverdue) {
      if (differenceInDays(now, new Date(complaint.createdAt)) >= threshold) {
        await prisma.complaint.update({ where: { id: complaint.id }, data: { isOverdue: true } });
        complaint.isOverdue = true;
      }
    }
  }

  const total = complaints.length;
  const overdue = complaints.filter(c => c.isOverdue).length;
  const resolved = complaints.filter(c => c.status === "RESOLVED").length;
  const inProgress = complaints.filter(c => c.status === "IN_PROGRESS").length;
  const open = complaints.filter(c => c.status === "OPEN").length;

  const statusData = [
    { name: "OPEN", value: open },
    { name: "IN_PROGRESS", value: inProgress },
    { name: "RESOLVED", value: resolved },
  ].filter(d => d.value > 0);

  const categoryMap = complaints.reduce((acc: any, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {});

  const categoryData = Object.keys(categoryMap).map(key => ({
    name: key,
    value: categoryMap[key],
  })).sort((a, b) => b.value - a.value);

  return { total, overdue, resolved, inProgress, open, statusData, categoryData };
}

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  const stats = await getDashboardStats();

  return (
    <div className="max-w-7xl mx-auto p-6 w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500 mt-1">Overview of society maintenance tasks</p>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/notices" className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">
            Post Notice
          </Link>
          <Link href="/admin/complaints" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm shadow-blue-900/20 flex items-center gap-2">
            View All Complaints <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 shadow-xl shadow-blue-900/5 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Complaints</p>
            <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
          </div>
        </div>

        <div className="bg-white/70 backdrop-blur-xl border border-white/50 shadow-xl shadow-blue-900/5 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-red-100 text-red-600 rounded-lg">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Overdue Issues</p>
            <p className="text-2xl font-bold text-slate-900">{stats.overdue}</p>
          </div>
        </div>

        <div className="bg-white/70 backdrop-blur-xl border border-white/50 shadow-xl shadow-blue-900/5 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-amber-100 text-amber-600 rounded-lg">
            <Loader2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">In Progress</p>
            <p className="text-2xl font-bold text-slate-900">{stats.inProgress}</p>
          </div>
        </div>

        <div className="bg-white/70 backdrop-blur-xl border border-white/50 shadow-xl shadow-blue-900/5 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Resolved</p>
            <p className="text-2xl font-bold text-slate-900">{stats.resolved}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 shadow-xl shadow-blue-900/5 p-6 rounded-2xl">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Complaints by Status</h2>
          {stats.statusData.length > 0 ? (
            <StatusChart data={stats.statusData} />
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">No data available</div>
          )}
        </div>

        <div className="bg-white/70 backdrop-blur-xl border border-white/50 shadow-xl shadow-blue-900/5 p-6 rounded-2xl">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Complaints by Category</h2>
          {stats.categoryData.length > 0 ? (
            <CategoryChart data={stats.categoryData} />
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">No data available</div>
          )}
        </div>
      </div>
    </div>
  );
}
