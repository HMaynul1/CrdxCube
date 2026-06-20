import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import AnalyticsClient from "@/components/vault/AnalyticsClient";

export const metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/signin");
  const uid = (session.user as any).id as string;

  const creds = await prisma.credential.findMany({
    where: { userId: uid },
    select: { category: true, isFavorite: true, expiresAt: true, createdAt: true },
  });

  const byCategory: Record<string, number> = {};
  const byMonth: Record<string, number> = {};
  const now = new Date();
  const in30d = new Date(Date.now() + 30 * 86_400_000);
  let expired = 0, expiringSoon = 0;

  for (const c of creds) {
    byCategory[c.category] = (byCategory[c.category] ?? 0) + 1;
    const m = new Date(c.createdAt).toLocaleDateString("en-US", { month: "short", year: "2-digit" });
    byMonth[m] = (byMonth[m] ?? 0) + 1;
    if (c.expiresAt) {
      if (new Date(c.expiresAt) < now) expired++;
      else if (new Date(c.expiresAt) < in30d) expiringSoon++;
    }
  }

  return (
    <AnalyticsClient
      total={creds.length}
      favorites={creds.filter((c) => c.isFavorite).length}
      expired={expired}
      expiringSoon={expiringSoon}
      byCategory={byCategory}
      byMonth={byMonth}
    />
  );
}
