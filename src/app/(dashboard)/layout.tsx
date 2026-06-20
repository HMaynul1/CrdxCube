import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardNav from "@/components/vault/DashboardNav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/signin");

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1 pb-20 md:pb-0 md:pl-56">{children}</main>
      <DashboardNav
        userName={session.user.name ?? ""}
        userEmail={session.user.email ?? ""}
        role={(session.user as any).role ?? "USER"}
      />
    </div>
  );
}
