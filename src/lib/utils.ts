import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(d: Date | string) {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function timeAgo(d: Date | string) {
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function maskSecret(v: string, show = 4) {
  if (v.length <= show) return "••••••••";
  return "•".repeat(8) + v.slice(-show);
}

export function generatePassword(len = 24): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?";
  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => chars[b % chars.length]).join("");
}

export function generateApiKey(prefix = "cv"): string {
  const arr = new Uint8Array(32);
  crypto.getRandomValues(arr);
  return `${prefix}_${Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

export function getStrength(pw: string): { score: number; label: string; pct: number; color: string } {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (pw.length >= 16) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[a-z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  if (s <= 2) return { score: s, label: "Weak", pct: 25, color: "bg-red-500" };
  if (s <= 3) return { score: s, label: "Fair", pct: 50, color: "bg-yellow-500" };
  if (s <= 5) return { score: s, label: "Strong", pct: 75, color: "bg-blue-500" };
  return { score: s, label: "Very Strong", pct: 100, color: "bg-emerald-500" };
}

export const CRED_LABELS: Record<string, string> = {
  PASSWORD: "Password", API_KEY: "API Key", TOKEN: "Token", DATABASE: "Database",
  SSH_KEY: "SSH Key", CLOUD_KEY: "Cloud Key", PAYMENT_KEY: "Payment", OAUTH_CREDENTIAL: "OAuth",
  CERTIFICATE: "Certificate", WEBHOOK: "Webhook", LICENSE: "License", CUSTOM: "Custom",
};

export const CRED_ICONS: Record<string, string> = {
  PASSWORD: "🔑", API_KEY: "🗝️", TOKEN: "🎫", DATABASE: "🗄️", SSH_KEY: "🔐",
  CLOUD_KEY: "☁️", PAYMENT_KEY: "💳", OAUTH_CREDENTIAL: "🔗", CERTIFICATE: "📜",
  WEBHOOK: "🪝", LICENSE: "📋", CUSTOM: "⚙️",
};

export const CRED_TYPES = Object.keys(CRED_LABELS);
