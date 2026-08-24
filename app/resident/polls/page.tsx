import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ResidentPollsClient } from "./client";

export default async function ResidentPollsPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "RESIDENT") {
    redirect("/login");
  }

  return <ResidentPollsClient />;
}
