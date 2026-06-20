import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import SettingsClient from "@/components/vault/SettingsClient";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/signin");
  return <SettingsClient user={{ name: session.user.name ?? "", email: session.user.email ?? "" }} />;
}
