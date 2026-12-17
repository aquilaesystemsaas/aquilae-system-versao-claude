"use client";

import { useId, useState, useTransition } from "react";
import { setInterest } from "@/app/app/contatos/actions";
import { interestLevels, type InterestLevel } from "@/lib/crm";

export function InterestControl({ contactId, propertyId, level: initial, title }: { contactId: string; propertyId: string; level: InterestLevel | null; title: string }) {
  const uid = useId();
  const [level, setLevel] = useState<InterestLevel | null>(initial);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const save = (next: InterestLevel | null) => start(async () => { const prev = level; setLevel(next); const r = await setInterest(contactId, propertyId, next); if (!r.ok) { setLevel(prev); setErr(r.error ?? "Erro."); } else setErr(""); });
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {level === null ? (
        <button type="button" disabled={pending} className="min-h-11 rounded-full px-4 text-sm font-medium ring-1 ring-line hover:ring-gold" onClick={() => save("medium")}>Marcar interesse<span className="sr-only"> em {title}</span></button>
      ) : (
        <>
          <label htmlFor={`${uid}-lv`} className="text-sm text-muted">Interesse:</label>
          <select id={`${uid}-lv`} value={level} disabled={pending} onChange={(e) => save(e.target.value as InterestLevel)} className="field !min-h-10 !w-auto !py-1.5 text-sm">
            {Object.entries(interestLevels).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <button type="button" disabled={pending} className="min-h-11 text-sm underline" onClick={() => save(null)}>Remover<span className="sr-only"> interesse em {title}</span></button>
        </>
      )}
      {err && <span role="alert" className="text-xs text-red-700">{err}</span>}
    </div>
  );
}
