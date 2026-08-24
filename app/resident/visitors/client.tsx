"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { UserPlus } from "lucide-react";

export function ResidentVisitorsClient() {
  const [visitors, setVisitors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", phone: "", purpose: "", expectedArrival: "" });

  const fetchVisitors = async () => {
    try {
      const res = await fetch("/api/visitors");
      if (res.ok) setVisitors(await res.json());
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchVisitors(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      setShowForm(false);
      setFormData({ name: "", phone: "", purpose: "", expectedArrival: "" });
      fetchVisitors();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">My Visitors</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Pre-approve guests and deliveries</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm shadow-blue-900/20 flex items-center justify-center gap-2"
        >
          <UserPlus className="w-5 h-5" />
          Pre-Approve Visitor
        </button>
      </div>

      {showForm && (
        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl p-6 rounded-2xl border border-white/50 dark:border-slate-700 shadow-xl shadow-blue-900/5 mb-8">
          <h2 className="text-xl font-bold mb-4 dark:text-white">New Visitor</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Name</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 border shadow-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Phone</label>
                <input required type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 border shadow-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Purpose</label>
                <input required type="text" placeholder="Guest, Delivery, etc." value={formData.purpose} onChange={e => setFormData({...formData, purpose: e.target.value})} className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 border shadow-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Expected Arrival</label>
                <input type="datetime-local" value={formData.expectedArrival} onChange={e => setFormData({...formData, expectedArrival: e.target.value})} className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 border shadow-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-600 dark:text-slate-400 font-medium">Cancel</button>
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium">Submit</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="text-center p-8 text-slate-500">Loading...</div>
        ) : visitors.length === 0 ? (
          <div className="text-center p-8 text-slate-500 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-slate-700">No expected visitors</div>
        ) : (
          visitors.map(v => (
            <div key={v.id} className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl p-5 rounded-2xl border border-white/50 dark:border-slate-700 shadow-xl shadow-blue-900/5 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">{v.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{v.purpose} • {v.phone}</p>
                {v.expectedArrival && <p className="text-xs text-slate-400 mt-1">Expected: {format(new Date(v.expectedArrival), "MMM d, h:mm a")}</p>}
              </div>
              <div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                  v.status === 'APPROVED' ? 'bg-blue-100 text-blue-700' :
                  v.status === 'ENTERED' ? 'bg-emerald-100 text-emerald-700' :
                  v.status === 'LEFT' ? 'bg-slate-100 text-slate-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {v.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
