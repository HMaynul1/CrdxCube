import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const uid = (session.user as any).id as string;

  const rl = rateLimit(`ocr:${uid}`, 20, 60_000);
  if (!rl.ok) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });

  const body = await req.json();
  const { text } = body;
  if (!text || typeof text !== "string") {
    return NextResponse.json({ error: "No text provided" }, { status: 400 });
  }

  return NextResponse.json({ success: true, data: extractFields(text) });
}

function extractFields(text: string) {
  const fields: Record<string, string> = {};
  let category = "CUSTOM";
  let confidence = 0;

  const patterns = [
    { key: "apiKey",           regex: /(?:api[_\s-]?key|api[_\s-]?token)\s*[=:]\s*([^\s,'"]+)/i,           category: "API_KEY"          },
    { key: "apiSecret",        regex: /(?:api[_\s-]?secret|secret[_\s-]?key)\s*[=:]\s*([^\s,'"]+)/i                                      },
    { key: "accessToken",      regex: /(?:access[_\s-]?token|bearer[_\s-]?token)\s*[=:]\s*([^\s,'"]+)/i,    category: "TOKEN"            },
    { key: "refreshToken",     regex: /refresh[_\s-]?token\s*[=:]\s*([^\s,'"]+)/i                                                         },
    { key: "clientId",         regex: /client[_\s-]?id\s*[=:]\s*([^\s,'"]+)/i,                              category: "OAUTH_CREDENTIAL" },
    { key: "clientSecret",     regex: /client[_\s-]?secret\s*[=:]\s*([^\s,'"]+)/i                                                         },
    { key: "password",         regex: /(?:password|passwd|pwd)\s*[=:]\s*([^\s,'"]+)/i,                       category: "PASSWORD"         },
    { key: "username",         regex: /(?:username|user[_\s-]?name|login)\s*[=:]\s*([^\s,'"]+)/i                                           },
    { key: "email",            regex: /(?:email|e-mail)\s*[=:]\s*([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i                      },
    { key: "connectionString", regex: /(?:connection[_\s-]?string|db[_\s-]?url|database[_\s-]?url)\s*[=:]\s*([^\s,'"]+)/i, category: "DATABASE" },
    { key: "webhookUrl",       regex: /(?:webhook[_\s-]?url|webhook)\s*[=:]\s*(https?:\/\/[^\s,'"]+)/i,     category: "WEBHOOK"          },
  ];

  if (/(?:AKIA|ASIA)[A-Z0-9]{16}/.test(text)) {
    const m = text.match(/((?:AKIA|ASIA)[A-Z0-9]{16})/);
    if (m) { fields.apiKey = m[1]; category = "CLOUD_KEY"; confidence += 30; }
  }
  if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(text)) {
    fields.privateKey = text; category = "SSH_KEY"; confidence += 40;
  }

  for (const p of patterns) {
    const m = text.match(p.regex);
    if (m?.[1]) {
      fields[p.key] = m[1];
      if (p.category && category === "CUSTOM") category = p.category;
      confidence += 15;
    }
  }

  if (!fields.email) {
    const em = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    if (em) { fields.email = em[0]; confidence += 10; }
  }

  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines[0] && lines[0].length < 80) fields.title = lines[0];

  return { category, fields, confidence: Math.min(confidence, 100) };
}
