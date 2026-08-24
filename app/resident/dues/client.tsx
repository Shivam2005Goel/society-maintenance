"use client";

import { Wallet, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default function ResidentDuesClient({ initialDues }: { initialDues: any[] }) {
  if (initialDues.length === 0) {
    return (
      <div className="p-12 text-center text-slate-500 bg-white rounded-2xl border border-slate-200">
        <Wallet className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p>You have no pending or past dues.</p>
      </div>
    );
  }

  const totalPending = initialDues
    .filter(d => d.status === "PENDING")
    .reduce((sum, d) => sum + d.amount, 0);

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-md flex items-center justify-between">
        <div>
          <p className="text-blue-100 font-medium mb-1">Total Pending Dues</p>
          <h2 className="text-4xl font-bold">₹{totalPending}</h2>
        </div>
        <div className="bg-white/10 p-4 rounded-full">
          <Wallet className="w-8 h-8 text-white" />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm">
              <th className="px-6 py-3 font-medium">Details</th>
              <th className="px-6 py-3 font-medium">Amount</th>
              <th className="px-6 py-3 font-medium">Due Date</th>
              <th className="px-6 py-3 font-medium text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {initialDues.map((due) => {
              const isOverdue = due.status === "PENDING" && new Date(due.dueDate) < new Date();
              
              return (
                <tr key={due.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-900">{due.title}</p>
                    {due.paidAt && (
                      <p className="text-xs text-slate-500 mt-0.5">
                        Paid on {format(new Date(due.paidAt), "MMM d, yyyy")}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-900">
                    ₹{due.amount}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {format(new Date(due.dueDate), "MMM d, yyyy")}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {due.status === "PAID" ? (
                      <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> PAID
                      </span>
                    ) : isOverdue ? (
                      <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold">
                        <AlertCircle className="w-3.5 h-3.5" /> OVERDUE
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-bold">
                        <Clock className="w-3.5 h-3.5" /> PENDING
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
