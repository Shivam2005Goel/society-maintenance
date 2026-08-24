import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import ResidentAmenitiesClient from "./client";

export default async function ResidentAmenitiesPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "RESIDENT") {
    redirect("/login");
  }

  const amenities = await prisma.amenity.findMany({
    where: { isAvailable: true },
    orderBy: { name: "asc" },
  });

  const myBookings = await prisma.booking.findMany({
    where: { userId: session.user.id },
    include: { amenity: { select: { name: true } } },
    orderBy: [{ date: "desc" }, { startTime: "desc" }]
  });

  return (
    <div className="max-w-7xl mx-auto p-6 w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Book Amenities</h1>
        <p className="text-slate-500 mt-1">Reserve shared facilities in the society</p>
      </div>
      
      <ResidentAmenitiesClient amenities={amenities} initialBookings={myBookings} />
    </div>
  );
}
