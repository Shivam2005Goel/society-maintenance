"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form-elements";
import { Plus, CheckCircle2, Wallet, Clock } from "lucide-react";
import { format } from "date-fns";

export default function AdminDuesClient({ initialDues, residents }: { initialDues: any[], residents: any[] }) {
  const [title, setTitle] = useState("Monthly Maintenance");
  const [amount, setAmount] = useState("1000");
  const [dueDate, setDueDate] = useState(format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), "yyyy-MM-dd"));
  const [userId, setUserId] = useState("ALL");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const res = await fetch("/api/dues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, amount, dueDate, userId }),
      });
      
      if (res.ok) {
        setTitle("Monthly Maintenance");
        setAmount("1000");
        router.refresh();
      } else {
        alert("Failed to assign dues");
      }
    } catch (error) {
      alert("Error");
    } finally {
      setIsLoading(false);
    }
  };

  const markAsPaid = async (id: string) => {
    if (!confirm("Confirm payment received for this due?")) return;
    try {
      await fetch(`/api/dues/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PAID" }),
      });
      router.refresh();
    } catch (error) {
      alert("Error updating status");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 sticky top-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-blue-600" /> Assign Dues
          </h2>
          <form onSubmit={handleAssign} className="space-y-4">
            <div className="space-y-1">
              <Label>Assign To</Label>
              <select
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">All Residents</option>
                {residents.map(r => (
                  <option key={r.id} value={r.id}>{r.name} ({r.email})</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Title</Label>
              <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Water Bill" required />
            </div>
            <div className="space-y-1">
              <Label>Amount (₹)</Label>
              <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} required min="1" />
            </div>
            <div className="space-y-1">
              <Label>Due Date</Label>
              <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required />
            </div>
            <Button type="submit" disabled={isLoading || residents.length === 0} className="w-full">
              {isLoading ? "Assigning..." : "Assign Due"}
            </Button>
          </form>
        </div>
      </div>
      
      <div className="lg:col-span-2 space-y-4">
        {initialDues.length === 0 ? (
          <div className="p-8 text-center text-slate-500 bg-white rounded-2xl border border-slate-200">
            No dues created yet.
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm">
                  <th className="px-6 py-3 font-medium">Resident</th>
                  <th className="px-6 py-3 font-medium">Details</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {initialDues.map((due) => (
                  <tr key={due.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">{due.user.name}</p>
                      <p className="text-xs text-slate-500">{due.user.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-800">{due.title}</p>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" /> Due: {format(new Date(due.dueDate), "MMM d, yyyy")}
                      </p>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      ₹{due.amount}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        due.status === "PAID" ? "bg-emerald-100 text-emerald-700" :
                        new Date(due.dueDate) < new Date() ? "bg-red-100 text-red-700" :
                        "bg-amber-100 text-amber-700"
                      }`}>
                        {due.status === "PAID" ? "PAID" : new Date(due.dueDate) < new Date() ? "OVERDUE" : "PENDING"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {due.status !== "PAID" && (
                        <button
                          onClick={() => markAsPaid(due.id)}
                          className="text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" /> Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
