"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Plus, BarChart3, Trash2 } from "lucide-react";

export function AdminPollsClient() {
  const [polls, setPolls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);

  const fetchPolls = async () => {
    try {
      const res = await fetch("/api/polls");
      if (res.ok) setPolls(await res.json());
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPolls(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validOptions = options.filter(o => o.trim() !== "");
    if (validOptions.length < 2) return alert("Please provide at least 2 options");

    try {
      await fetch("/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, options: validOptions }),
      });
      setShowForm(false);
      setQuestion("");
      setOptions(["", ""]);
      fetchPolls();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Community Polls</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Gather resident feedback</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm shadow-blue-900/20 flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Poll
        </button>
      </div>

      {showForm && (
        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl p-6 rounded-2xl border border-white/50 dark:border-slate-700 shadow-xl shadow-blue-900/5 mb-8">
          <h2 className="text-xl font-bold mb-4 dark:text-white">New Poll</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Question</label>
              <input required type="text" value={question} onChange={e => setQuestion(e.target.value)} className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 border shadow-sm" placeholder="e.g., Should we install solar panels?" />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Options</label>
              {options.map((opt, idx) => (
                <div key={idx} className="flex gap-2 mb-2">
                  <input type="text" value={opt} onChange={e => {
                    const newOpts = [...options];
                    newOpts[idx] = e.target.value;
                    setOptions(newOpts);
                  }} className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 border shadow-sm" placeholder={`Option ${idx + 1}`} />
                  {options.length > 2 && (
                    <button type="button" onClick={() => setOptions(options.filter((_, i) => i !== idx))} className="text-red-500 hover:text-red-700 p-2"><Trash2 className="w-5 h-5" /></button>
                  )}
                </div>
              ))}
              <button type="button" onClick={() => setOptions([...options, ""])} className="text-blue-600 dark:text-blue-400 text-sm font-medium mt-2">+ Add another option</button>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-600 dark:text-slate-400 font-medium">Cancel</button>
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium">Create Poll</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="text-center p-8 text-slate-500">Loading...</div>
        ) : polls.length === 0 ? (
          <div className="text-center p-8 text-slate-500 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-slate-700">No polls created yet</div>
        ) : (
          polls.map(poll => {
            const totalVotes = poll.options.reduce((sum: number, opt: any) => sum + opt._count.votes, 0);
            return (
              <div key={poll.id} className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl p-6 rounded-2xl border border-white/50 dark:border-slate-700 shadow-xl shadow-blue-900/5">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{poll.question}</h3>
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${poll.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-800'}`}>
                    {poll.status}
                  </span>
                </div>
                
                <div className="space-y-3">
                  {poll.options.map((opt: any) => {
                    const percentage = totalVotes > 0 ? Math.round((opt._count.votes / totalVotes) * 100) : 0;
                    return (
                      <div key={opt.id} className="relative">
                        <div className="flex justify-between text-sm mb-1 z-10 relative">
                          <span className="font-medium text-slate-700 dark:text-slate-200">{opt.text}</span>
                          <span className="text-slate-500 dark:text-slate-400">{opt._count.votes} votes ({percentage}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                          <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${percentage}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <BarChart3 className="w-4 h-4" />
                  Total Votes: {totalVotes} • Created {format(new Date(poll.createdAt), "MMM d, yyyy")}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
