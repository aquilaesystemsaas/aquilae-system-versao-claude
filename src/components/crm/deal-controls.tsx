"use client";

import { useRouter } from "next/navigation";
import { useActionState, useId, useState, useTransition } from "react";
import { deleteDeal, moveDeal, saveCommission } from "@/app/app/negociacoes/actions";
import { FormFeedback } from "@/components/form-feedback";
import { SubmitButton } from "@/components/submit-button";
import { commissionStatuses, dealLostReasons } from "@/lib/crm";
import { formatBRL } from "@/lib/utils";

type Stage = { id: string; name: string; kind: string };

export function DealStageControl({ dealId, stages, stageId }: { dealId: string; stages: Stage[]; stageId: string }) {
  const uid = useId();
  const router = useRouter();
  const [stage, setStage] = useState(stageId);
  const [reason, setReason] = useState(dealLostReasons[0]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const target = stages.find((s) => s.id === stage);
  const dirty = stage !== stageId;
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <label htmlFor={`${uid}-st`} className="text-sm font-medium">Etapa</label>
        <select id={`${uid}-st`} value={stage} onChange={(e) => setStage(e.target.value)} className="field">{stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      </div>
      {dirty && target?.kind === "lost" && (
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-rs`} className="text-sm font-medium">Motivo da perda</label>
          <select id={`${uid}-rs`} value={reason} onChange={(e) => setReason(e.target.value)} className="field">{dealLostReasons.map((r) => <option key={r}>{r}</option>)}</select>
        </div>
      )}
      {dirty && target?.kind === "won" && <p className="text-sm text-muted">Ao concluir, o imóvel ligado a esta negociação é marcado como vendido ou alugado e sai do seu site.</p>}
      {dirty && (
        <button type="button" disabled={pending} className="btn btn-gold !py-2.5"
          onClick={() => start(async () => { const r = await moveDeal(dealId, stage, reason); if (r.ok) { setMsg({ ok: true, text: r.propertyUpdated ? "Negociação concluída e imóvel atualizado." : "Etapa atualizada." }); router.refresh(); } else setMsg({ ok: false, text: r.error ?? "Erro." }); })}>
          Mover para “{target?.name}”
        </button>
      )}
      <span role={msg?.ok === false ? "alert" : "status"} className={`block text-sm ${msg?.ok === false ? "text-red-700" : "text-muted"}`}>{msg?.text}</span>
    </div>
  );
}

export function CommissionForm({ dealId, dealValue, c }: { dealId: string; dealValue: number | null; c: { percentage: string; amount: string; status: string; due: string; notes: string; receivedLabel: string | null } }) {
  const [state, action] = useActionState(saveCommission, undefined);
  const [pct, setPct] = useState(c.percentage);
  const [amount, setAmount] = useState(c.amount);
  const pctNum = Number(pct.replace(",", "."));
  const suggested = dealValue && Number.isFinite(pctNum) && pct !== "" ? Math.round(dealValue * pctNum) / 100 : null;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="deal_id" value={dealId} />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor="cm-pc" className="text-sm font-medium">Percentual (%)</label>
          <input id="cm-pc" name="percentage" inputMode="decimal" value={pct} onChange={(e) => setPct(e.target.value)} className="field" placeholder="6" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="cm-am" className="text-sm font-medium">Valor da comissão (R$)</label>
          <input id="cm-am" name="amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="field" placeholder={suggested ? String(suggested).replace(".", ",") : "Calculado pelo percentual"} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="cm-st" className="text-sm font-medium">Situação</label>
          <select id="cm-st" name="status" defaultValue={c.status} className="field">{Object.entries(commissionStatuses).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        </div>
      </div>
      {suggested !== null && amount === "" && <p className="-mt-2 text-sm text-muted">Com {pct}% sobre {formatBRL(dealValue!)}, a comissão será {formatBRL(suggested)}.</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="cm-du" className="text-sm font-medium">Previsão de recebimento</label>
          <input id="cm-du" name="due" type="date" defaultValue={c.due} className="field" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="cm-no" className="text-sm font-medium">Observações</label>
          <input id="cm-no" name="notes" maxLength={2000} defaultValue={c.notes} className="field" />
        </div>
      </div>
      {c.receivedLabel && <p className="text-sm text-muted">Recebida em {c.receivedLabel}.</p>}
      <FormFeedback state={state} />
      <SubmitButton pending="Salvando...">Salvar comissão</SubmitButton>
    </form>
  );
}

export function DeleteDealButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  return (
    <div>
      <button type="button" disabled={pending} className="min-h-11 text-sm text-red-700 underline"
        onClick={() => { if (confirm(`Excluir a negociação "${name}"? A comissão dela também será apagada.`)) start(async () => { const r = await deleteDeal(id); if (r.ok) router.push("/app/negociacoes"); else setErr(r.error ?? "Erro."); }); }}>
        {pending ? "Excluindo..." : "Excluir negociação"}
      </button>
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
    </div>
  );
}
