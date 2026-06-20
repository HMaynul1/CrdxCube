import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { encryptField } from "@/lib/encryption";
import { z } from "zod";

const ENCRYPTED = ["password","token","apiKey","apiSecret","accessToken","refreshToken","clientSecret","privateKey","certificate","pin","connectionString"];

const createSchema = z.object({
  category: z.enum(["PASSWORD","API_KEY","TOKEN","DATABASE","SSH_KEY","CLOUD_KEY","PAYMENT_KEY","OAUTH_CREDENTIAL","CERTIFICATE","WEBHOOK","LICENSE","CUSTOM"]),
  title: z.string().min(1).max(200),
  description: z.string().max(500).optional(),
  url: z.string().max(2048).optional(),
  username: z.string().max(255).optional(),
  email: z.string().max(255).optional(),
  password: z.string().max(8192).optional(),
  token: z.string().max(8192).optional(),
  apiKey: z.string().max(8192).optional(),
  apiSecret: z.string().max(8192).optional(),
  accessToken: z.string().max(8192).optional(),
  refreshToken: z.string().max(8192).optional(),
  clientId: z.string().max(1024).optional(),
  clientSecret: z.string().max(8192).optional(),
  privateKey: z.string().max(65536).optional(),
  publicKey: z.string().max(65536).optional(),
  certificate: z.string().max(65536).optional(),
  pin: z.string().max(100).optional(),
  connectionString: z.string().max(8192).optional(),
  webhookUrl: z.string().max(2048).optional(),
  customFields: z.record(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  folder: z.string().max(100).optional(),
  isFavorite: z.boolean().optional(),
  expiresAt: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const uid = (session.user as any).id as string;

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const folder = searchParams.get("folder");
  const search = searchParams.get("q");
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const pageSize = Math.min(100, parseInt(searchParams.get("pageSize") ?? "50"));

  const where: any = { userId: uid };
  if (category) where.category = category;
  if (folder) where.folder = folder;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { username: { contains: search, mode: "insensitive" } },
      { tags: { has: search } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.credential.findMany({
      where,
      orderBy: [{ isFavorite: "desc" }, { updatedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true, category: true, title: true, description: true,
        url: true, username: true, email: true, clientId: true,
        publicKey: true, webhookUrl: true, tags: true, folder: true,
        isFavorite: true, strength: true, expiresAt: true,
        lastUsed: true, createdAt: true, updatedAt: true,
      },
    }),
    prisma.credential.count({ where }),
  ]);

  return NextResponse.json({ items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const uid = (session.user as any).id as string;

  const body = await req.json();
  const p = createSchema.safeParse(body);
  if (!p.success) return NextResponse.json({ error: p.error.errors[0]?.message }, { status: 400 });

  const { customFields, tags, expiresAt, ...rest } = p.data;
  const data: any = { ...rest };

  for (const field of ENCRYPTED) {
    if (data[field] && typeof data[field] === "string") {
      data[field] = encryptField(data[field]);
    }
  }

  const credential = await prisma.credential.create({
    data: {
      userId: uid,
      ...data,
      customFields: customFields ?? undefined,
      tags: tags ?? [],
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
    },
  });

  await prisma.auditLog
    .create({ data: { userId: uid, action: "CREDENTIAL_CREATED", details: { id: credential.id, title: credential.title } } })
    .catch(() => {});

  return NextResponse.json({ success: true, data: { id: credential.id } }, { status: 201 });
}
