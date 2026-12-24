"use client";
import { useEffect, useState } from "react";
import { readLastLogin, type LoginMethod } from "@/lib/last-login";

/** Selo dourado "Último usado": só aparece no método que a pessoa usou da última vez neste aparelho. */
export function LastUsedBadge({ method, className = "" }: { method: LoginMethod; className?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(readLastLogin() === method); }, [method]);
  if (!on) return null;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-0.5 text-[10px] leading-4 font-bold uppercase tracking-wider text-ink ${className}`}>
      <svg viewBox="0 0 20 20" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10.5l4 4 8-9" /></svg>
      Último usado
    </span>
  );
}
