"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/form-elements";
import { Plus, CheckCircle2, XCircle } from "lucide-react";

export default function AdminAmenitiesClient({ initialAmenities }: { initialAmenities: any[] }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [maxCapacity, setMaxCapacity] = useState("10");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const res = await fetch("/api/amenities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, maxCapacity }),
      });
      
      if (res.ok) {
        setName("");
        setDescription("");
        setMaxCapacity("10");
        router.refresh();
      } else {
        alert("Failed to create amenity");
      }
    } catch (error) {
      alert("Error");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAvailability = async (id: string, isAvailable: boolean) => {
    try {
      await fetch(`/api/amenities/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: !isAvailable }),
      });
      router.refresh();
    } catch (error) {
      alert("Error updating availability");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 sticky top-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Add New Amenity</h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-1">
              <Label>Facility Name</Label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Clubhouse" required />
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Rules, timing, etc." rows={3} />
            </div>
            <div className="space-y-1">
              <Label>Max Capacity</Label>
              <Input type="number" value={maxCapacity} onChange={e => setMaxCapacity(e.target.value)} required min="1" />
            </div>
            <Button type="submit" disabled={isLoading} className="w-full flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" /> {isLoading ? "Adding..." : "Add Amenity"}
            </Button>
          </form>
        </div>
      </div>
      
      <div className="lg:col-span-2 space-y-4">
        {initialAmenities.length === 0 ? (
          <div className="p-8 text-center text-slate-500 bg-white rounded-2xl border border-slate-200">
            No amenities created yet.
          </div>
        ) : (
          initialAmenities.map(amenity => (
            <div key={amenity.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{amenity.name}</h3>
                  <p className="text-sm text-slate-500 mt-1 max-w-xl">{amenity.description}</p>
                </div>
                <button 
                  onClick={() => toggleAvailability(amenity.id, amenity.isAvailable)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    amenity.isAvailable ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" : "bg-red-100 text-red-700 hover:bg-red-200"
                  }`}
                >
                  {amenity.isAvailable ? <><CheckCircle2 className="w-3.5 h-3.5" /> Available</> : <><XCircle className="w-3.5 h-3.5" /> Unavailable</>}
                </button>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <h4 className="text-sm font-semibold text-slate-700 mb-3">Recent Bookings</h4>
                {amenity.bookings.length === 0 ? (
                  <p className="text-sm text-slate-500">No active bookings.</p>
                ) : (
                  <div className="space-y-2">
                    {amenity.bookings.map((booking: any) => (
                      <div key={booking.id} className="flex justify-between items-center text-sm bg-white p-2 rounded-lg border border-slate-200">
                        <div>
                          <span className="font-medium text-slate-900">{booking.user.name}</span>
                          <span className="text-slate-500 ml-2">{booking.date}</span>
                        </div>
                        <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs font-medium">
                          {booking.startTime} - {booking.endTime}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
