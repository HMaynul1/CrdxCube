import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { encryptField, decryptField } from "@/lib/encryption";

const ENCRYPTED = ["password","token","apiKey","apiSecret","accessToken","refreshToken","clientSecret","privateKey","certificate","pin","connectionString"];

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const uid = (session.user as any).id as string;

  const cred = await prisma.credential.findFirst({ where: { id: params.id, userId: uid } });
  if (!cred) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const decrypted: any = { ...cred };
  for (const field of ENCRYPTED) {
    const val = (cred as any)[field];
    if (val) {
      try { decrypted[field] = decryptField(val); }
      catch { decrypted[field] = null; }
    }
  }

  await prisma.credential.update({ where: { id: params.id }, data: { lastUsed: new Date() } }).catch(() => {});
  await prisma.auditLog
    .create({ data: { userId: uid, action: "CREDENTIAL_VIEWED", details: { id: params.id } } })
    .catch(() => {});

  return NextResponse.json({ data: decrypted });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const uid = (session.user as any).id as string;

  const cred = await prisma.credential.findFirst({ where: { id: params.id, userId: uid } });
  if (!cred) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const updateData: any = {};
  for (const [key, value] of Object.entries(body)) {
    if (ENCRYPTED.includes(key) && value && typeof value === "string") {
      updateData[key] = encryptField(value);
    } else {
      updateData[key] = value;
    }
  }

  await prisma.credential.update({ where: { id: params.id }, data: { ...updateData, updatedAt: new Date() } });
  await prisma.auditLog
    .create({ data: { userId: uid, action: "CREDENTIAL_UPDATED", details: { id: params.id } } })
    .catch(() => {});

  return NextResponse.json({ success: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const uid = (session.user as any).id as string;

  const cred = await prisma.credential.findFirst({ where: { id: params.id, userId: uid } });
  if (!cred) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.credential.delete({ where: { id: params.id } });
  await prisma.auditLog
    .create({ data: { userId: uid, action: "CREDENTIAL_DELETED", details: { id: params.id, title: cred.title } } })
    .catch(() => {});

  return NextResponse.json({ success: true });
}
