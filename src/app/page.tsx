import Link from "next/link";
import { Shield, Key, Lock, Eye, Zap, RefreshCw, Check, ChevronRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-sm">CredVault Pro</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/signin" className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              Sign In
            </Link>
            <Link href="/signup" className="px-3 py-1.5 text-sm font-semibold bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-4 pt-16 pb-12 max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-full text-xs font-medium mb-5">
          <Lock className="h-3 w-3" />
          AES-256-GCM Zero-Knowledge Encryption
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-5 leading-tight">
          Your secrets,{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-purple-400">
            vault-locked
          </span>
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto mb-8 leading-relaxed">
          Store passwords, API keys, tokens, SSH keys, database credentials — all encrypted end-to-end.
          Your master key never leaves your device.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/signup" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition-all shadow-lg shadow-primary/25 active:scale-95">
            <Shield className="h-4 w-4" /> Start for Free <ChevronRight className="h-4 w-4" />
          </Link>
          <Link href="/signin" className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl font-medium border border-border hover:bg-accent transition-colors">
            Sign in to Vault
          </Link>
        </div>
        <p className="text-xs text-muted-foreground mt-4">No credit card · Free forever for personal use</p>
      </section>

      {/* Features */}
      <section className="px-4 py-8 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-5 card-hover">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${f.bg}`}>
                <f.icon className={`h-5 w-5 ${f.color}`} />
              </div>
              <h3 className="font-semibold text-sm mb-1.5">{f.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Credential types */}
      <section className="px-4 py-8 max-w-5xl mx-auto text-center">
        <h2 className="text-xl font-bold mb-2">12 credential types</h2>
        <p className="text-sm text-muted-foreground mb-6">Every secret a developer needs to store</p>
        <div className="flex flex-wrap justify-center gap-2">
          {CRED_TYPES.map((c) => (
            <span key={c} className="px-3 py-1.5 bg-muted rounded-full text-xs font-medium">{c}</span>
          ))}
        </div>
      </section>

      {/* Security */}
      <section className="px-4 py-8 max-w-5xl mx-auto">
        <div className="bg-gradient-to-br from-violet-600/10 via-purple-600/5 to-background border border-primary/20 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="h-5 w-5 text-primary" />
            <h2 className="font-bold text-lg">Security you can trust</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SEC_FEATURES.map((f) => (
              <div key={f} className="flex items-start gap-2">
                <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="h-3 w-3 text-primary" />
                </div>
                <span className="text-sm text-muted-foreground">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-12 max-w-xl mx-auto text-center">
        <h2 className="text-2xl font-bold mb-3">Ready to secure your credentials?</h2>
        <p className="text-muted-foreground text-sm mb-6">Join developers who trust CredVault Pro.</p>
        <Link href="/signup" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3.5 rounded-xl font-semibold hover:opacity-90 shadow-lg shadow-primary/25 active:scale-95 transition-all">
          Create Free Vault <ChevronRight className="h-4 w-4" />
        </Link>
      </section>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        <p>© {new Date().getFullYear()} CredVault Pro · Built for developers</p>
      </footer>
    </div>
  );
}

const FEATURES = [
  { icon: Key,       title: "12 Credential Types",      desc: "Passwords, API keys, tokens, OAuth, SSH, databases, certificates, webhooks and more.", bg: "bg-violet-100 dark:bg-violet-900/30", color: "text-violet-600 dark:text-violet-400" },
  { icon: Shield,    title: "AES-256-GCM Encryption",   desc: "Military-grade encryption with per-credential random IVs. Server never sees your plaintext data.", bg: "bg-blue-100 dark:bg-blue-900/30",   color: "text-blue-600 dark:text-blue-400"   },
  { icon: Eye,       title: "OCR Scanning",             desc: "Scan documents or screenshots to auto-extract credentials using Tesseract.js offline OCR.", bg: "bg-green-100 dark:bg-green-900/30",  color: "text-green-600 dark:text-green-400" },
  { icon: Zap,       title: "One-Click Copy",           desc: "Copy any field instantly. Auto-clears clipboard after 30 seconds for security.", bg: "bg-yellow-100 dark:bg-yellow-900/30", color: "text-yellow-600 dark:text-yellow-400"},
  { icon: Lock,      title: "Brute-Force Protection",   desc: "Rate limiting, bcrypt hashing, audit logs, and JWT sessions keep your vault locked tight.", bg: "bg-red-100 dark:bg-red-900/30",     color: "text-red-600 dark:text-red-400"     },
  { icon: RefreshCw, title: "Password Generator",       desc: "Generate cryptographically secure passwords and API keys with customizable character rules.", bg: "bg-purple-100 dark:bg-purple-900/30", color: "text-purple-600 dark:text-purple-400"},
];

const SEC_FEATURES = [
  "AES-256-GCM encryption per credential",
  "bcrypt password hashing (cost factor 12)",
  "Per-credential random initialization vectors",
  "Rate limiting & brute-force protection",
  "Complete audit log of all actions",
  "HTTPS-only with HSTS & security headers",
  "JWT sessions with 30-day expiry",
  "NeonDB PostgreSQL with SSL",
];

const CRED_TYPES = [
  "🔑 Passwords", "🗝️ API Keys", "🎫 Access Tokens", "🔐 SSH Keys",
  "🗄️ Databases", "☁️ Cloud Keys", "💳 Payment Keys", "🔗 OAuth Creds",
  "📜 Certificates", "🪝 Webhooks", "📋 License Keys", "⚙️ Custom",
];
