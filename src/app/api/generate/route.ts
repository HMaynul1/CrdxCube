import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { randomBytes } from "crypto";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { type = "password", length = 20, uppercase = true, lowercase = true, numbers = true, symbols = true, prefix = "cv" } = body;

  if (type === "api_key") {
    return NextResponse.json({ value: `${prefix}_${randomBytes(32).toString("hex")}` });
  }

  let charset = "";
  if (uppercase) charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (lowercase) charset += "abcdefghijklmnopqrstuvwxyz";
  if (numbers)   charset += "0123456789";
  if (symbols)   charset += "!@#$%^&*()_+-=[]{}|;:,.<>?";
  if (!charset)  charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  const safeLen = Math.min(Math.max(parseInt(String(length)), 8), 128);
  const bytes = randomBytes(safeLen);
  const password = Array.from(bytes, (b) => charset[b % charset.length]).join("");

  return NextResponse.json({ value: password });
}
