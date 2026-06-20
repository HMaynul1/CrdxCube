import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import CreatorAdminClient from "@/components/admin/CreatorAdminClient";

export const metadata = { title: "Creator Admin" };

export default async function CreatorAdminPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "CREATOR") redirect("/vault");
  return <CreatorAdminClient />;
}
