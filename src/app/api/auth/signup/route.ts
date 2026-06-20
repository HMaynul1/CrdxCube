import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().email().max(255),
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_-]+$/, "Letters, numbers, _ and - only"),
  displayName: z.string().max(60).optional(),
  password: z
    .string().min(12, "Min 12 characters").max(128)
    .regex(/[A-Z]/, "Need uppercase")
    .regex(/[a-z]/, "Need lowercase")
    .regex(/[0-9]/, "Need number")
    .regex(/[^A-Za-z0-9]/, "Need special character"),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const rl = rateLimit(`signup:${ip}`, 5, 15 * 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const p = schema.safeParse(body);
    if (!p.success) {
      return NextResponse.json({ error: p.error.errors[0]?.message ?? "Invalid input" }, { status: 400 });
    }

    const { email, username, displayName, password } = p.data;

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }] },
    });
    if (existing) {
      const field = existing.email === email.toLowerCase() ? "email" : "username";
      return NextResponse.json({ error: `That ${field} is already taken` }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        username: username.toLowerCase(),
        displayName: displayName ?? username,
        passwordHash,
      },
    });

    await prisma.auditLog
      .create({ data: { userId: user.id, action: "ACCOUNT_CREATED", ipAddress: ip } })
      .catch(() => {});

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (e) {
    console.error("[SIGNUP]", e);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
