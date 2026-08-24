import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ResidentVisitorsClient } from "./client";

export default async function ResidentVisitorsPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "RESIDENT") {
    redirect("/login");
  }

  return <ResidentVisitorsClient />;
}
