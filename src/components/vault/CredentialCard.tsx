"use client";

import { useState } from "react";
import { Copy, Star, ExternalLink, Trash2, Eye, MoreVertical, Check } from "lucide-react";
import toast from "react-hot-toast";
import { CRED_LABELS, CRED_ICONS, timeAgo } from "@/lib/utils";

interface Props {
  cred: any;
  onView: () => void;
  onDelete: () => void;
  onToggleFav: () => void;
}

export default function CredentialCard({ cred, onView, onDelete, onToggleFav }: Props) {
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const isExpired = cred.expiresAt && new Date(cred.expiresAt) < new Date();
  const isSoon = cred.expiresAt && !isExpired && new Date(cred.expiresAt) < new Date(Date.now() + 30 * 86400000);

  async function copyUsername() {
    const val = cred.username || cred.email;
    if (!val) return toast.error("No username/email stored");
    await navigator.clipboard.writeText(val);
    setCopied(true);
    toast.success("Username copied!");
    setTimeout(() => setCopied(false), 2000);
    setTimeout(() => navigator.clipboard.writeText("").catch(() => {}), 30000);
  }

  return (
    <div className={`bg-card border rounded-2xl p-4 card-hover cursor-pointer relative ${isExpired ? "border-destructive/40" : isSoon ? "border-yellow-400/50" : "border-border"}`}
      onClick={onView}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-2xl leading-none flex-shrink-0">{CRED_ICONS[cred.category] ?? "🔑"}</span>
          <div className="min-w-0">
            <p className="font-semibold text-sm leading-tight truncate">{cred.title}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{CRED_LABELS[cred.category] ?? cred.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-0.5 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
          <button onClick={onToggleFav}
            className={`p-1.5 rounded-lg transition-colors ${cred.isFavorite ? "text-yellow-500" : "text-muted-foreground hover:text-yellow-500"}`}>
            <Star className="h-4 w-4" fill={cred.isFavorite ? "currentColor" : "none"} />
          </button>
          <div className="relative">
            <button onClick={(e) => { e.stopPropagation(); setMenu(!menu); }}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
              <MoreVertical className="h-4 w-4" />
            </button>
            {menu && (
              <div className="absolute right-0 top-8 z-50 bg-card border border-border rounded-xl shadow-xl w-40 py-1.5 animate-fade-in">
                <button onClick={(e) => { e.stopPropagation(); onView(); setMenu(false); }}
                  className="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm hover:bg-accent transition-colors">
                  <Eye className="h-4 w-4" /> View & Edit
                </button>
                <button onClick={(e) => { e.stopPropagation(); copyUsername(); setMenu(false); }}
                  className="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm hover:bg-accent transition-colors">
                  {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                  Copy Username
                </button>
                {cred.url && (
                  <a href={cred.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm hover:bg-accent transition-colors">
                    <ExternalLink className="h-4 w-4" /> Open URL
                  </a>
                )}
                <hr className="my-1 border-border" />
                <button onClick={(e) => { e.stopPropagation(); onDelete(); setMenu(false); }}
                  className="flex items-center gap-2.5 w-full px-3.5 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors">
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Identifier row */}
      {(cred.username || cred.email) && (
        <p className="text-xs text-muted-foreground mb-2 truncate">{cred.username || cred.email}</p>
      )}

      {/* Description */}
      {cred.description && (
        <p className="text-xs text-muted-foreground mb-2 line-clamp-1">{cred.description}</p>
      )}

      {/* Tags */}
      {cred.tags?.length > 0 && (
        <div className="flex gap-1 flex-wrap mb-2">
          {cred.tags.slice(0, 3).map((t: string) => (
            <span key={t} className="px-1.5 py-0.5 bg-primary/10 text-primary text-[10px] rounded-md font-medium">{t}</span>
          ))}
          {cred.tags.length > 3 && <span className="text-[10px] text-muted-foreground">+{cred.tags.length - 3}</span>}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-1 pt-2 border-t border-border/50">
        {isExpired ? (
          <span className="text-[10px] text-destructive font-semibold">⚠ Expired</span>
        ) : isSoon ? (
          <span className="text-[10px] text-yellow-600 font-medium">⚠ Expiring soon</span>
        ) : (
          <span className="text-[10px] text-muted-foreground">{timeAgo(cred.updatedAt)}</span>
        )}
        {cred.folder && (
          <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md">📁 {cred.folder}</span>
        )}
      </div>

      {/* Backdrop for menu */}
      {menu && <div className="fixed inset-0 z-40" onClick={(e) => { e.stopPropagation(); setMenu(false); }} />}
    </div>
  );
}
