import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(_req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !["CREATOR", "ADMIN"].includes((session.user as any).role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [totalUsers, totalCredentials, recentLogs] = await Promise.all([
    prisma.user.count(),
    prisma.credential.count(),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { user: { select: { email: true, username: true } } },
    }),
  ]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const activeToday = await prisma.auditLog.groupBy({
    by: ["userId"],
    where: { createdAt: { gte: today } },
    _count: true,
  });

  return NextResponse.json({
    stats: { totalUsers, totalCredentials, activeToday: activeToday.length },
    recentLogs,
  });
}
