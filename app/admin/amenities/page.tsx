import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import AdminAmenitiesClient from "./client";

export default async function AdminAmenitiesPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  const amenities = await prisma.amenity.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      bookings: {
        where: { status: "CONFIRMED" },
        include: { user: { select: { name: true } } },
        orderBy: { date: "asc" }
      }
    }
  });

  return (
    <div className="max-w-7xl mx-auto p-6 w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Manage Amenities</h1>
          <p className="text-slate-500 mt-1">Add facilities and view resident bookings</p>
        </div>
      </div>
      
      <AdminAmenitiesClient initialAmenities={amenities} />
    </div>
  );
}
