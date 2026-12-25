"use client";
import type { ReactNode } from "react";
import { money } from "@/lib/money";
import { PlusIcon } from "../icons";

export function Money({ id, name, label, value, onChange, hint, placeholder = "0" }: { id: string; name?: string; label: string; value: string; onChange: (v: string) => void; hint?: string; placeholder?: string }) {
  return (
    <div><label htmlFor={id} className="lbl">{label}</label>
      <div className="relative"><span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-tx2" aria-hidden="true">R$</span><input id={id} name={name} value={value} onChange={(e) => onChange(money(e.target.value))} inputMode="decimal" placeholder={placeholder} className="field num !pl-11" autoComplete="off" /></div>
      {hint && <p className="hint mt-1.5">{hint}</p>}</div>
  );
}

/** Quantidade com botões grandes: mais rápido que abrir o teclado. */
export function Stepper({ label, value, onChange, max = 50 }: { label: string; value: string; onChange: (v: string) => void; max?: number }) {
  const n = Math.max(0, parseInt(value || "0", 10) || 0);
  const b = "icb !h-11 !w-11 shadow-[inset_0_0_0_1px_var(--c-line2)] disabled:opacity-35";
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="font-semibold">{label}</span>
      <div className="flex items-center gap-1" role="group" aria-label={label}>
        <button type="button" className={b} disabled={n <= 0} aria-label={`Menos ${label.toLowerCase()}`} onClick={() => onChange(String(n - 1))}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14" /></svg></button>
        <output className="num w-9 text-center text-lg font-semibold" aria-live="polite">{n}</output>
        <button type="button" className={b} disabled={n >= max} aria-label={`Mais ${label.toLowerCase()}`} onClick={() => onChange(String(n + 1))}><PlusIcon size={18} strokeWidth={2} /></button>
      </div>
    </div>
  );
}

/** Opções lado a lado em botões. */
export function Choice({ label, options, value, onChange, scroll = false }: { label: string; options: [string, string][]; value: string; onChange: (v: string) => void; scroll?: boolean }) {
  return <div className={`opts ${scroll ? "opts-x" : ""}`} role="group" aria-label={label}>{options.map(([k, l]) => <button key={k} type="button" className="opt" aria-pressed={value === k} onClick={() => onChange(k)}>{l}</button>)}</div>;
}

/** Liga/desliga com explicação ao lado. */
export function Toggle({ on, onChange, title, text }: { on: boolean; onChange: (v: boolean) => void; title: ReactNode; text?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0"><p className="font-semibold">{title}</p>{text && <p className="hint">{text}</p>}</div>
      <button type="button" role="switch" aria-checked={on} aria-label={typeof title === "string" ? title : undefined} className="switch mt-0.5" onClick={() => onChange(!on)}><span /></button>
    </div>
  );
}
