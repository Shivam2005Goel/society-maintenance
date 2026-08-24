import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { format } from "date-fns";
import { ArrowLeft, Clock, MessageSquare, AlertCircle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import AdminComplaintUpdateForm from "./update-form";

export default async function AdminComplaintDetails({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  const { id } = await params;

  const complaint = await prisma.complaint.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true } },
      history: {
        orderBy: { createdAt: "asc" }
      }
    }
  });

  if (!complaint) {
    return <div className="p-12 text-center text-slate-500">Complaint not found</div>;
  }

  const statusColors = {
    OPEN: "bg-amber-100 text-amber-800",
    IN_PROGRESS: "bg-blue-100 text-blue-800",
    RESOLVED: "bg-emerald-100 text-emerald-800",
  };

  return (
    <div className="max-w-6xl mx-auto p-6 w-full">
      <Link href="/admin/complaints" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Complaints
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                  {complaint.title}
                  {complaint.isOverdue && (
                    <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-100 px-2.5 py-1 rounded-full uppercase tracking-wider">
                      <AlertCircle className="w-3 h-3" /> Overdue
                    </span>
                  )}
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  Reported by <span className="font-medium text-slate-700">{complaint.user.name}</span> ({complaint.user.email})
                </p>
              </div>
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${statusColors[complaint.status as keyof typeof statusColors]}`}>
                {complaint.status.replace("_", " ")}
              </span>
            </div>
            
            <div className="flex items-center gap-6 text-sm text-slate-500 mb-6 border-b border-slate-100 pb-6">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {format(new Date(complaint.createdAt), "MMM d, yyyy")}
              </div>
              <div>Category: <span className="font-medium text-slate-900">{complaint.category}</span></div>
              <div>Priority: <span className="font-medium text-slate-900">{complaint.priority}</span></div>
            </div>

            <div className="prose prose-slate max-w-none">
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Description</h3>
              <p className="text-slate-700 whitespace-pre-wrap">{complaint.description}</p>
            </div>

            {complaint.photoUrl && (
              <div className="mt-8 border-t border-slate-100 pt-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-3">Attached Photo</h3>
                <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-slate-50 h-[300px] w-full max-w-md">
                  <Image 
                    src={complaint.photoUrl} 
                    alt="Complaint attachment" 
                    fill 
                    className="object-contain" 
                  />
                </div>
              </div>
            )}
          </div>
          
          <AdminComplaintUpdateForm complaintId={complaint.id} currentStatus={complaint.status} currentPriority={complaint.priority} />
        </div>

        <div className="lg:col-span-1">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 sticky top-24">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              Status History
            </h3>
            
            <div className="space-y-6">
              {complaint.history.map((record, index) => (
                <div key={record.id} className="relative flex gap-4">
                  {index !== complaint.history.length - 1 && (
                    <div className="absolute top-8 left-3.5 w-px h-full bg-slate-200" />
                  )}
                  
                  <div className="relative z-10 w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center shrink-0 ring-4 ring-slate-50">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  </div>
                  
                  <div className="flex-1 pb-4">
                    <p className="text-sm font-semibold text-slate-900">
                      {record.status.replace("_", " ")}
                    </p>
                    <p className="text-xs text-slate-500 mb-2">
                      {format(new Date(record.createdAt), "MMM d, yyyy • h:mm a")} by {record.actorName}
                    </p>
                    {record.note && (
                      <div className="text-sm text-slate-700 bg-white p-3 rounded-lg border border-slate-100 shadow-sm">
                        {record.note}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
