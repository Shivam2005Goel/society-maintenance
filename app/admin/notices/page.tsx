"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/form-elements";
import { Pin, Send } from "lucide-react";

export default function AdminNoticesPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isImportant, setIsImportant] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, isImportant }),
      });

      if (res.ok) {
        setTitle("");
        setContent("");
        setIsImportant(false);
        router.push("/notices");
        router.refresh();
      } else {
        alert("Failed to create notice");
      }
    } catch (err) {
      alert("Error creating notice");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 w-full">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Create New Notice</h1>
      
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
        <div className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="title">Notice Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Water Supply Interruption"
              required
            />
          </div>
          
          <div className="space-y-1">
            <Label htmlFor="content">Notice Details</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Provide the details of the notice..."
              rows={6}
              required
            />
          </div>

          <div className="flex items-center gap-2 mt-4 p-4 bg-slate-50 border border-slate-100 rounded-lg">
            <input
              type="checkbox"
              id="isImportant"
              checked={isImportant}
              onChange={(e) => setIsImportant(e.target.checked)}
              className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <Label htmlFor="isImportant" className="flex items-center gap-2 cursor-pointer text-base">
              Mark as Important 
              <Pin className="w-4 h-4 text-amber-500 fill-amber-500" />
            </Label>
            <p className="text-sm text-slate-500 ml-auto">
              (This will pin the notice and email all residents)
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100">
          <Button type="submit" disabled={isLoading} className="gap-2">
            <Send className="w-4 h-4" />
            {isLoading ? "Posting..." : "Post Notice"}
          </Button>
        </div>
      </form>
    </div>
  );
}
