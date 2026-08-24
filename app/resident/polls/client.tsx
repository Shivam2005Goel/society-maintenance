"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { BarChart3, CheckCircle2 } from "lucide-react";

export function ResidentPollsClient() {
  const [polls, setPolls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  const handleVote = async (pollId: string, optionId: string) => {
    try {
      const res = await fetch(`/api/polls/${pollId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId }),
      });
      if (res.ok) {
        fetchPolls();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to vote");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Community Polls</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Have your say in society decisions</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="text-center p-8 text-slate-500">Loading...</div>
        ) : polls.length === 0 ? (
          <div className="text-center p-8 text-slate-500 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-slate-700">No active polls</div>
        ) : (
          polls.map(poll => {
            const hasVoted = poll.votes && poll.votes.length > 0;
            const totalVotes = poll.options.reduce((sum: number, opt: any) => sum + opt._count.votes, 0);

            return (
              <div key={poll.id} className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl p-6 rounded-2xl border border-white/50 dark:border-slate-700 shadow-xl shadow-blue-900/5">
                <div className="flex justify-between items-start mb-6">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{poll.question}</h3>
                  {hasVoted && (
                    <span className="flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                      <CheckCircle2 className="w-4 h-4" /> Voted
                    </span>
                  )}
                </div>
                
                <div className="space-y-3">
                  {poll.options.map((opt: any) => {
                    const percentage = totalVotes > 0 ? Math.round((opt._count.votes / totalVotes) * 100) : 0;
                    const isSelected = hasVoted && poll.votes[0].optionId === opt.id;
                    
                    if (hasVoted) {
                      return (
                        <div key={opt.id} className="relative p-3 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                          <div className={`absolute top-0 left-0 h-full transition-all duration-1000 ${isSelected ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-slate-100 dark:bg-slate-800'}`} style={{ width: `${percentage}%` }}></div>
                          <div className="relative z-10 flex justify-between text-sm font-medium">
                            <span className={isSelected ? "text-blue-700 dark:text-blue-300" : "text-slate-700 dark:text-slate-300"}>
                              {opt.text} {isSelected && "(Your Vote)"}
                            </span>
                            <span className="text-slate-600 dark:text-slate-400">{percentage}%</span>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleVote(poll.id, opt.id)}
                        className="w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all font-medium text-slate-700 dark:text-slate-200"
                      >
                        {opt.text}
                      </button>
                    );
                  })}
                </div>
                
                <div className="mt-6 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-4">
                  <BarChart3 className="w-4 h-4" />
                  Total Votes: {totalVotes} • Posted {format(new Date(poll.createdAt), "MMM d, yyyy")}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
