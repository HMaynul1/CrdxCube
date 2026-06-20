import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import VaultClient from "@/components/vault/VaultClient";

export const metadata = { title: "My Vault" };

export default async function VaultPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  const uid = (session.user as any).id as string;

  const [total, favorites, expiringSoon] = await Promise.all([
    prisma.credential.count({ where: { userId: uid } }),
    prisma.credential.count({ where: { userId: uid, isFavorite: true } }),
    prisma.credential.count({
      where: { userId: uid, expiresAt: { lte: new Date(Date.now() + 30 * 86_400_000), gte: new Date() } },
    }),
  ]);

  return (
    <VaultClient
      userName={session.user.name ?? "there"}
      stats={{ total, favorites, expiringSoon }}
    />
  );
}
