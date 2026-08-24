"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form-elements";
import { Calendar, Clock, XCircle, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

export default function ResidentAmenitiesClient({ amenities, initialBookings }: { amenities: any[], initialBookings: any[] }) {
  const [selectedAmenity, setSelectedAmenity] = useState(amenities[0]?.id || "");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("11:00");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amenityId: selectedAmenity, date, startTime, endTime }),
      });
      
      if (res.ok) {
        alert("Booking successful!");
        router.refresh();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to book");
      }
    } catch (error) {
      alert("Error booking amenity");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      router.refresh();
    } catch (error) {
      alert("Error cancelling booking");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 sticky top-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" /> New Booking
          </h2>
          
          {amenities.length === 0 ? (
            <p className="text-sm text-slate-500">No amenities available for booking.</p>
          ) : (
            <form onSubmit={handleBook} className="space-y-4">
              <div className="space-y-1">
                <Label>Select Amenity</Label>
                <select
                  value={selectedAmenity}
                  onChange={(e) => setSelectedAmenity(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {amenities.map(a => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="space-y-1">
                <Label>Date</Label>
                <Input type="date" value={date} onChange={e => setDate(e.target.value)} required min={format(new Date(), "yyyy-MM-dd")} />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Start Time</Label>
                  <Input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <Label>End Time</Label>
                  <Input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} required />
                </div>
              </div>
              
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? "Confirming..." : "Confirm Booking"}
              </Button>
            </form>
          )}
        </div>
      </div>
      
      <div className="lg:col-span-2 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-600" /> My Bookings
        </h2>
        
        {initialBookings.length === 0 ? (
          <div className="p-8 text-center text-slate-500 bg-white rounded-2xl border border-slate-200">
            You haven't made any bookings yet.
          </div>
        ) : (
          <div className="space-y-3">
            {initialBookings.map(booking => (
              <div key={booking.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-slate-900">{booking.amenity.name}</h3>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      booking.status === "CONFIRMED" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" /> {booking.date} 
                    <span className="mx-1">•</span> 
                    <Clock className="w-3.5 h-3.5" /> {booking.startTime} - {booking.endTime}
                  </p>
                </div>
                
                {booking.status === "CONFIRMED" && new Date(`${booking.date}T${booking.startTime}`) > new Date() && (
                  <button 
                    onClick={() => handleCancel(booking.id)}
                    className="text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4" /> Cancel
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
