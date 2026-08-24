"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Shield, Check, X, Clock, LogIn, LogOut } from "lucide-react";

export function AdminVisitorsClient() {
  const [visitors, setVisitors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVisitors = async () => {
    try {
      const res = await fetch("/api/visitors");
      if (res.ok) {
        const data = await res.json();
        setVisitors(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisitors();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    try {
      await fetch(`/api/visitors/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      fetchVisitors();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Gate Security</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage society visitors and daily entries</p>
        </div>
      </div>

      <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-slate-700 shadow-xl shadow-blue-900/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50/50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-medium border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="px-6 py-4">Visitor Details</th>
                <th className="px-6 py-4">Purpose / Vehicle</th>
                <th className="px-6 py-4">Host (Resident)</th>
                <th className="px-6 py-4">Expected Arrival</th>
                <th className="px-6 py-4">Status / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">Loading...</td></tr>
              ) : visitors.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">No visitors logged today</td></tr>
              ) : (
                visitors.map((visitor) => (
                  <tr key={visitor.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{visitor.name}</div>
                      <div className="text-slate-500 dark:text-slate-400 text-xs mt-1">{visitor.phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-slate-700 dark:text-slate-300">{visitor.purpose}</div>
                      {visitor.vehicleNumber && (
                        <div className="text-slate-500 dark:text-slate-400 text-xs mt-1 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded inline-block">
                          {visitor.vehicleNumber}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900 dark:text-slate-100">{visitor.user?.name}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                      {visitor.expectedArrival ? format(new Date(visitor.expectedArrival), "MMM d, h:mm a") : "-"}
                    </td>
                    <td className="px-6 py-4">
                      {visitor.status === "PENDING" && (
                        <div className="flex gap-2">
                          <button onClick={() => updateStatus(visitor.id, "APPROVED")} className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded text-xs font-semibold hover:bg-emerald-200">Approve</button>
                          <button onClick={() => updateStatus(visitor.id, "REJECTED")} className="bg-red-100 text-red-700 px-3 py-1 rounded text-xs font-semibold hover:bg-red-200">Reject</button>
                        </div>
                      )}
                      {visitor.status === "APPROVED" && (
                        <button onClick={() => updateStatus(visitor.id, "ENTERED")} className="bg-blue-100 text-blue-700 px-3 py-1 rounded text-xs font-semibold hover:bg-blue-200 flex items-center gap-1"><LogIn className="w-3 h-3"/> Mark Entry</button>
                      )}
                      {visitor.status === "ENTERED" && (
                        <button onClick={() => updateStatus(visitor.id, "LEFT")} className="bg-slate-100 text-slate-700 px-3 py-1 rounded text-xs font-semibold hover:bg-slate-200 flex items-center gap-1"><LogOut className="w-3 h-3"/> Mark Exit</button>
                      )}
                      {(visitor.status === "REJECTED" || visitor.status === "LEFT") && (
                        <span className="text-slate-500 font-medium text-xs px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded">{visitor.status}</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
