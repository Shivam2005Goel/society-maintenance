import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Bell, Pin } from "lucide-react";
import { format } from "date-fns";

export default async function NoticesPage() {
  const session = await getServerSession(authOptions);
  
  const notices = await prisma.notice.findMany({
    orderBy: [
      { isImportant: 'desc' },
      { createdAt: 'desc' }
    ],
  });

  return (
    <div className="max-w-4xl mx-auto p-6 w-full">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-blue-100 p-3 rounded-full">
          <Bell className="w-6 h-6 text-blue-600" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900">Notice Board</h1>
      </div>

      {notices.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 shadow-sm">
          No notices posted yet.
        </div>
      ) : (
        <div className="space-y-6">
          {notices.map((notice) => (
            <div 
              key={notice.id} 
              className={`bg-white rounded-xl p-6 border shadow-sm transition-all hover:shadow-md ${
                notice.isImportant ? 'border-amber-300 bg-amber-50/30' : 'border-slate-200'
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  {notice.isImportant && (
                    <Pin className="w-4 h-4 text-amber-600 fill-amber-600 rotate-45" />
                  )}
                  <h2 className="text-xl font-bold text-slate-900">{notice.title}</h2>
                </div>
                <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                  {format(new Date(notice.createdAt), "MMM d, yyyy • h:mm a")}
                </span>
              </div>
              <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                {notice.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
