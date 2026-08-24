import Link from "next/link";
import { format } from "date-fns";
import { AlertCircle, Clock, CheckCircle2 } from "lucide-react";

export function ComplaintCard({ complaint, href }: { complaint: any, href: string }) {
  const statusColors = {
    OPEN: "bg-amber-100 text-amber-800 border-amber-200",
    IN_PROGRESS: "bg-blue-100 text-blue-800 border-blue-200",
    RESOLVED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  };

  const priorityColors = {
    LOW: "text-slate-500",
    MEDIUM: "text-amber-500",
    HIGH: "text-red-500 font-bold",
  };

  return (
    <Link href={href} className="block group">
      <div className={`bg-white/70 backdrop-blur-xl rounded-2xl p-5 border shadow-xl shadow-blue-900/5 transition-all group-hover:scale-[1.02] group-hover:bg-white/90 ${complaint.isOverdue ? 'border-red-300 bg-red-50/50' : 'border-white/50'}`}>
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2">
            {complaint.isOverdue && (
              <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                <AlertCircle className="w-3 h-3" /> Overdue
              </span>
            )}
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${statusColors[complaint.status as keyof typeof statusColors]}`}>
              {complaint.status.replace("_", " ")}
            </span>
          </div>
          <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {format(new Date(complaint.createdAt), "MMM d, yyyy")}
          </span>
        </div>
        
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors mb-1 line-clamp-1">
          {complaint.title}
        </h3>
        
        <div className="flex items-center gap-4 text-sm mt-3">
          <div className="flex flex-col">
            <span className="text-slate-500 text-xs">Category</span>
            <span className="font-medium text-slate-700">{complaint.category}</span>
          </div>
          <div className="w-px h-8 bg-slate-200"></div>
          <div className="flex flex-col">
            <span className="text-slate-500 text-xs">Priority</span>
            <span className={priorityColors[complaint.priority as keyof typeof priorityColors]}>
              {complaint.priority}
            </span>
          </div>
          {complaint.user && (
            <>
              <div className="w-px h-8 bg-slate-200"></div>
              <div className="flex flex-col">
                <span className="text-slate-500 text-xs">Resident</span>
                <span className="font-medium text-slate-700 truncate max-w-[120px]">{complaint.user.name}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
