"use client";
import type { ReactNode } from "react";
import { toast } from "./ui/feedback";

/** Compartilha um endereço pelo celular; no computador, copia. */
export function ShareLink({ url, title, text, className, children, label }: { url: string; title: string; text?: string; className?: string; children: ReactNode; label?: string }) {
  return (
    <button type="button" className={className} aria-label={label} onClick={async () => {
      const full = new URL(url, window.location.origin).toString();
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ title, text, url: full }); } catch { /* a pessoa desistiu */ } return; }
      try { await navigator.clipboard.writeText(full); toast("Link copiado"); } catch { toast(full, { ms: 6000 }); }
    }}>{children}</button>
  );
}
