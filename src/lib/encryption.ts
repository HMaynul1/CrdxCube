import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

const ALGO = "aes-256-gcm";

export function encryptField(plain: string): string {
  const key = Buffer.from(process.env.ENCRYPTION_MASTER_KEY!, "hex");
  const iv = randomBytes(16);
  const cipher = createCipheriv(ALGO, key, iv);
  let enc = cipher.update(plain, "utf8", "hex");
  enc += cipher.final("hex");
  return JSON.stringify({ iv: iv.toString("hex"), d: enc, t: cipher.getAuthTag().toString("hex") });
}

export function decryptField(json: string): string {
  const key = Buffer.from(process.env.ENCRYPTION_MASTER_KEY!, "hex");
  const { iv, d, t } = JSON.parse(json);
  const dec = createDecipheriv(ALGO, key, Buffer.from(iv, "hex"));
  dec.setAuthTag(Buffer.from(t, "hex"));
  let out = dec.update(d, "hex", "utf8");
  out += dec.final("utf8");
  return out;
}

export function generateSecureToken(bytes = 32): string {
  return randomBytes(bytes).toString("hex");
}
