import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ComplaintCard } from "@/components/complaint-card";

export default async function ResidentDashboard() {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "RESIDENT") {
    redirect("/login");
  }

  // Fetch complaints for this resident
  // In a real app we'd use absolute URL or just hit DB directly in server component
  // Since we are server side, we can just use Prisma here for simplicity
  const { PrismaClient } = await import('@prisma/client');
  const prisma = new PrismaClient();
  
  const complaints = await prisma.complaint.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="max-w-5xl mx-auto p-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Complaints</h1>
          <p className="text-slate-500 mt-1">Track the status of your reported issues</p>
        </div>
        <Link 
          href="/resident/complaints/new" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm shadow-blue-900/20 flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Raise Complaint
        </Link>
      </div>

      {complaints.length === 0 ? (
        <div className="bg-white/70 backdrop-blur-xl p-12 rounded-2xl border border-white/50 text-center shadow-xl shadow-blue-900/5">
          <div className="mx-auto w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
            <Plus className="w-8 h-8 text-slate-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-700 mb-2">No complaints yet</h2>
          <p className="text-slate-500 max-w-md mx-auto mb-6">
            You haven't reported any issues. If you face any problems in your apartment, raise a complaint here.
          </p>
          <Link 
            href="/resident/complaints/new" 
            className="text-blue-600 font-medium hover:underline"
          >
            Raise your first complaint
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {complaints.map((complaint) => (
            <ComplaintCard 
              key={complaint.id} 
              complaint={complaint} 
              href={`/resident/complaints/${complaint.id}`} 
            />
          ))}
        </div>
      )}
    </div>
  );
}
