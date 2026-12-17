"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { convertLead, deleteLead, moveLead, saveFollowup } from "@/app/app/leads/actions";
import { leadLostReasons } from "@/lib/crm";

type Stage = { id: string; name: string; kind: string };

export function LeadControls({ leadId, name, stages, stageId, nextAction, nextAt, notes, contactId }: {
  leadId: string; name: string; stages: Stage[]; stageId: string; nextAction: string; nextAt: string; notes: string; contactId: string | null;
}) {
  const uid = useId();
  const router = useRouter();
  const [stage, setStage] = useState(stageId);
  const [reason, setReason] = useState(leadLostReasons[0]);
  const [na, setNa] = useState(nextAction);
  const [at, setAt] = useState(nextAt);
  const [nt, setNt] = useState(notes);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const target = stages.find((s) => s.id === stage);
  const dirty = stage !== stageId;
  const say = (ok: boolean, text: string) => setMsg({ ok, text });

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-st`} className="text-sm font-medium">Etapa do funil</label>
          <select id={`${uid}-st`} value={stage} onChange={(e) => setStage(e.target.value)} className="field">{stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        </div>
        {dirty && target?.kind === "lost" && (
          <div className="space-y-1.5">
            <label htmlFor={`${uid}-rs`} className="text-sm font-medium">Motivo da perda</label>
            <select id={`${uid}-rs`} value={reason} onChange={(e) => setReason(e.target.value)} className="field">{leadLostReasons.map((r) => <option key={r}>{r}</option>)}</select>
          </div>
        )}
        {dirty && (
          <button type="button" disabled={pending} className="btn btn-gold !py-2.5"
            onClick={() => start(async () => { const r = await moveLead(leadId, stage, reason); if (r.ok) { say(true, "Etapa atualizada."); router.refresh(); } else say(false, r.error ?? "Erro."); })}>
            Mover para “{target?.name}”
          </button>
        )}
      </div>

      <form className="space-y-3 border-t border-line pt-5" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await saveFollowup(leadId, { nextAction: na, nextAt: at, notes: nt }); say(r.ok, r.ok ? "Salvo." : r.error ?? "Erro."); }); }}>
        <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
          <div className="space-y-1.5">
            <label htmlFor={`${uid}-na`} className="text-sm font-medium">Próximo passo</label>
            <input id={`${uid}-na`} value={na} maxLength={200} onChange={(e) => setNa(e.target.value)} className="field" placeholder="Ex.: Enviar fotos do apartamento" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor={`${uid}-at`} className="text-sm font-medium">Quando</label>
            <input id={`${uid}-at`} type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} className="field" />
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-nt`} className="text-sm font-medium">Anotações fixas (só você vê)</label>
          <textarea id={`${uid}-nt`} rows={3} maxLength={5000} value={nt} onChange={(e) => setNt(e.target.value)} className="field" placeholder="Perfil do cliente, preferências, combinados..." />
        </div>
        <button type="submit" disabled={pending} className="btn btn-dark !py-2.5">{pending ? "Salvando..." : "Salvar"}</button>
      </form>

      <div className="flex flex-wrap items-center gap-x-5 border-t border-line pt-4">
        {!contactId && (
          <button type="button" disabled={pending} className="min-h-11 text-sm font-medium underline"
            onClick={() => start(async () => { const r = await convertLead(leadId); if (r.ok && r.contactId) router.push(`/app/contatos/${r.contactId}`); else say(false, r.error ?? "Erro."); })}>
            Salvar como contato
          </button>
        )}
        <button type="button" disabled={pending} className="min-h-11 text-sm text-red-700 underline"
          onClick={() => { if (confirm(`Excluir o lead ${name}? O histórico dele também será apagado.`)) start(async () => { const r = await deleteLead(leadId); if (r.ok) router.push("/app/leads"); else say(false, r.error ?? "Erro."); }); }}>
          Excluir lead
        </button>
        <span role={msg?.ok === false ? "alert" : "status"} className={`text-sm ${msg?.ok === false ? "text-red-700" : "text-muted"}`}>{msg?.text}</span>
      </div>
    </div>
  );
}
