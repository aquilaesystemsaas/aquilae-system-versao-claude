"use client";

import { useState, useTransition } from "react";
import { deleteSubmission, updateSubmission } from "@/app/app/avaliacoes/actions";
import { submissionStatuses, type SubmissionStatus } from "@/lib/submissions";

export type SubmissionView = {
  id: string; name: string; phone: string | null; whatsapp: string | null; email: string | null;
  property_type: string | null; type_label: string | null; neighborhood: string | null; city: string | null; state: string | null;
  desired_price: number | null; description: string | null; status: SubmissionStatus; broker_notes: string | null;
  created_at: string; photos: string[]; wa: string | null; priceLabel: string | null;
};

export function SubmissionCard({ s }: { s: SubmissionView }) {
  const [status, setStatus] = useState<SubmissionStatus>(s.status);
  const [notes, setNotes] = useState(s.broker_notes ?? "");
  const [msg, setMsg] = useState<string | null>(null);
  const [gone, setGone] = useState(false);
  const [pending, start] = useTransition();
  if (gone) return null;
  const where = [s.neighborhood, s.city, s.state].filter(Boolean).join(", ");
  const when = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(s.created_at));

  return (
    <li className="rounded-2xl border border-line bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-2xl">{s.name}{s.status === "new" && <span className="ml-3 rounded-full bg-gold px-2.5 py-0.5 align-middle font-sans text-xs font-bold text-ink">novo</span>}</p>
          <p className="text-sm text-muted">{when}</p>
        </div>
        {s.wa && <a href={s.wa} target="_blank" rel="noopener noreferrer" className="btn btn-gold !py-2.5">Chamar no WhatsApp<span className="sr-only"> com {s.name} (nova aba)</span></a>}
      </div>

      <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
        {s.type_label && <div><dt className="text-muted">Tipo</dt><dd className="font-medium">{s.type_label}</dd></div>}
        {where && <div><dt className="text-muted">Localização</dt><dd className="font-medium">{where}</dd></div>}
        {s.priceLabel && <div><dt className="text-muted">Valor que o proprietário imagina</dt><dd className="font-medium">{s.priceLabel}</dd></div>}
        {(s.phone || s.email) && <div><dt className="text-muted">Contato</dt><dd className="font-medium">{[s.phone, s.email].filter(Boolean).join(" · ")}</dd></div>}
      </dl>
      {s.description && <p className="mt-3 whitespace-pre-line rounded-xl bg-slate-100 p-3 text-sm">{s.description}</p>}

      {s.photos.length > 0 && (
        <ul className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8" aria-label="Fotos enviadas">
          {s.photos.map((u, i) => (
            <li key={u} className="aspect-square overflow-hidden rounded-lg ring-1 ring-line">
              <a href={u} target="_blank" rel="noopener noreferrer" aria-label={`Abrir foto ${i + 1} em tamanho grande (nova aba)`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u} alt={`Foto ${i + 1} enviada por ${s.name}`} loading="lazy" className="h-full w-full object-cover" />
              </a>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 grid gap-4 border-t border-line pt-4 md:grid-cols-[14rem_1fr]">
        <div className="space-y-1.5">
          <label htmlFor={`st-${s.id}`} className="text-sm font-medium">Situação</label>
          <select id={`st-${s.id}`} value={status} onChange={(e) => setStatus(e.target.value as SubmissionStatus)} className="field">
            {(Object.keys(submissionStatuses) as SubmissionStatus[]).map((k) => <option key={k} value={k}>{submissionStatuses[k]}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`nt-${s.id}`} className="text-sm font-medium">Suas anotações (só você vê)</label>
          <textarea id={`nt-${s.id}`} rows={2} maxLength={5000} value={notes} onChange={(e) => setNotes(e.target.value)} className="field" />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" disabled={pending} className="btn btn-dark !py-2.5" onClick={() => start(async () => { const r = await updateSubmission(s.id, status, notes); setMsg(r.ok ? "Salvo." : r.error ?? "Erro."); })}>{pending ? "Salvando..." : "Salvar"}</button>
        <button type="button" disabled={pending} className="min-h-11 text-sm text-red-700 underline" onClick={() => { if (confirm(`Excluir o pedido de ${s.name}? As fotos também serão apagadas.`)) start(async () => { const r = await deleteSubmission(s.id); if (r.ok) setGone(true); else setMsg(r.error ?? "Erro."); }); }}>Excluir pedido</button>
        <span role="status" className="text-sm text-muted">{msg}</span>
      </div>
    </li>
  );
}
