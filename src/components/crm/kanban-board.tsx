"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { leadLostReasons } from "@/lib/crm";
import { Tag } from "@/components/tag";
import { Avatar } from "@/components/avatar";
import { WhatsAppIcon } from "@/components/icons";

export type Stage = { id: string; name: string; color: string | null; kind: "open" | "won" | "lost" };
export type BoardLead = {
  id: string; name: string; stageId: string; contact: string; preview: string | null; property: string | null;
  when: string; nextAction: string | null; overdue: boolean; wa: string | null; isNew: boolean; meta?: string | null;
};
export type MoveFn = (id: string, stageId: string, lostReason?: string) => Promise<{ ok: boolean; error?: string }>;

export function KanbanBoard({ stages, leads: initial, move, base, label = "Funil de leads", emptyText = "Solte um lead aqui", people = true, lostTitle = "Por que o lead foi perdido?", lostReasons = leadLostReasons }: {
  stages: Stage[]; leads: BoardLead[]; move: MoveFn; base: string; label?: string; emptyText?: string; /** mostra as iniciais (leads) */ people?: boolean; lostTitle?: string; lostReasons?: string[];
}) {
  const [leads, setLeads] = useState(initial);
  const [msg, setMsg] = useState<string>("");
  const [pending, start] = useTransition();
  const [over, setOver] = useState<string | null>(null);
  const [loss, setLoss] = useState<{ leadId: string; stageId: string } | null>(null);
  const [reason, setReason] = useState(lostReasons[0]);
  const dlg = useRef<HTMLDialogElement>(null);

  function apply(leadId: string, stageId: string, lostReason?: string) {
    const prev = leads;
    const lead = leads.find((l) => l.id === leadId);
    if (!lead || lead.stageId === stageId) return;
    setLeads((ls) => ls.map((l) => (l.id === leadId ? { ...l, stageId, isNew: false } : l)));
    const stageName = stages.find((s) => s.id === stageId)?.name ?? "";
    start(async () => {
      const r = await move(leadId, stageId, lostReason);
      if (r.ok) setMsg(`${lead.name} movido para "${stageName}".`);
      else { setLeads(prev); setMsg(r.error ?? "Não foi possível mover."); }
    });
  }

  function request(leadId: string, stageId: string) {
    const st = stages.find((s) => s.id === stageId);
    if (st?.kind === "lost") { setLoss({ leadId, stageId }); setReason(lostReasons[0]); dlg.current?.showModal(); return; }
    apply(leadId, stageId);
  }

  return (
    <>
      <p role="status" aria-live="polite" className="sr-only">{msg}</p>
      {msg && <p className="mb-3 text-sm text-muted" aria-hidden="true">{msg}</p>}
      <div className="relative -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 md:scroll-px-0 overflow-x-auto px-4 pb-4 md:mx-0 md:px-0" role="group" aria-label={label}>
        {stages.map((st) => {
          const items = leads.filter((l) => l.stageId === st.id);
          const shown = st.kind === "open" ? items : items.slice(0, 20);
          return (
            <section
              key={st.id}
              aria-label={`${st.name}, ${items.length} lead${items.length === 1 ? "" : "s"}`}
              onDragOver={(e) => { e.preventDefault(); setOver(st.id); }}
              onDragLeave={() => setOver((o) => (o === st.id ? null : o))}
              onDrop={(e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData("text/plain"); if (id) request(id, st.id); }}
              className={`w-[82vw] shrink-0 snap-start rounded-2xl border border-t-[3px] bg-slate-50 p-3 sm:w-72 ${over === st.id ? "border-gold" : "border-line"}`}
              style={{ borderTopColor: st.color ?? undefined }}
            >
              <h2 className="mb-3 flex items-center justify-between gap-2 text-sm font-semibold">
                <Tag color={st.color}>{st.name}</Tag>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-muted ring-1 ring-line">{items.length}</span>
              </h2>
              <ul className="space-y-2">
                {shown.map((l) => (
                  <li key={l.id} draggable onDragStart={(e) => { e.dataTransfer.setData("text/plain", l.id); e.dataTransfer.effectAllowed = "move"; }} className="cursor-grab rounded-xl border border-line bg-white p-3.5 transition-shadow hover:shadow-md active:cursor-grabbing">
                    <div className="flex items-center gap-2.5">
                      {people && <Avatar name={l.name} size={36} />}
                      <div className="min-w-0 flex-1">
                        <Link href={`${base}/${l.id}`} className="font-semibold leading-snug underline-offset-2 hover:underline">{l.name}</Link>
                        {l.contact && <p className="truncate text-xs text-muted">{l.contact}</p>}
                      </div>
                      {l.isNew && <Tag tone="gold" className="self-start">Novo</Tag>}
                    </div>
                    {l.meta && <p className="mt-1 text-sm font-semibold">{l.meta}</p>}
                    {l.property && <p className="mt-1 truncate text-xs">Imóvel: {l.property}</p>}
                    {l.preview && <p className="mt-1.5 line-clamp-2 text-xs text-muted">{l.preview}</p>}
                    {l.nextAction && <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-tx2">{l.overdue ? <Tag tone="red">Atrasado</Tag> : <span className="text-muted">Próximo passo:</span>}{l.nextAction}</p>}
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-muted">{l.when}</span>
                      {l.wa && <a href={l.wa} target="_blank" rel="noopener noreferrer" className="chip-btn chip-main !min-h-9 !px-3 !py-1"><WhatsAppIcon size={15} />WhatsApp<span className="sr-only"> com {l.name} (nova aba)</span></a>}
                    </div>
                    <label className="mt-2 block">
                      <span className="sr-only">Mover {l.name} para outra etapa</span>
                      <select value={l.stageId} disabled={pending} onChange={(e) => request(l.id, e.target.value)} className="field !min-h-9 !py-1 text-xs">
                        {stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </label>
                  </li>
                ))}
              </ul>
              {items.length === 0 && <p className="rounded-xl border border-dashed border-line p-4 text-center text-xs text-muted">{emptyText}</p>}
              {items.length > shown.length && <p className="mt-2 text-center text-xs text-muted">Mostrando os {shown.length} mais recentes de {items.length}.</p>}
            </section>
          );
        })}
      </div>

      <dialog ref={dlg} aria-labelledby="loss-t" className="m-auto w-[min(92vw,24rem)] rounded-2xl bg-white p-0 text-ink backdrop:bg-black/60" onClose={() => setLoss(null)}>
        <form method="dialog" className="space-y-4 p-5" onSubmit={() => { if (loss) apply(loss.leadId, loss.stageId, reason); }}>
          <h2 id="loss-t" className="font-display text-xl">{lostTitle}</h2>
          <p className="text-sm text-muted">Isso ajuda você a entender o que pode melhorar.</p>
          <label className="block space-y-1.5"><span className="text-sm font-medium">Motivo</span>
            <select value={reason} onChange={(e) => setReason(e.target.value)} className="field">{lostReasons.map((r) => <option key={r}>{r}</option>)}</select>
          </label>
          <div className="flex justify-end gap-3">
            <button type="button" className="btn btn-ghost-dark !py-2.5" onClick={() => dlg.current?.close()}>Cancelar</button>
            <button type="submit" className="btn btn-dark !py-2.5">Confirmar</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
