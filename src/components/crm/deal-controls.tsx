"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import { deleteDeal, saveCommission } from "@/app/app/negociacoes/actions";
import { act, safe } from "@/lib/act";
import { FormFeedback } from "@/components/form-feedback";
import { SubmitButton } from "@/components/submit-button";
import { commissionStatuses } from "@/lib/crm";
import { money } from "@/lib/money";
import { formatBRLTile } from "@/lib/utils";
import { CheckIcon, TrashIcon } from "../icons";
import { EditSheet, useSaved } from "../ui/edit-sheet";
import { ask, toast } from "../ui/feedback";
import { Money } from "../ui/inputs";
import { ActionForm } from "@/components/ui/action-form";

const sendCommission = safe(saveCommission);

export type Commission = { percentage: string; amount: string; status: string; due: string; notes: string; receivedLabel: string | null; dueLabel: string | null; value: number | null };

function CommissionForm({ dealId, dealValue, c }: { dealId: string; dealValue: number | null; c: Commission }) {
  const [state, action] = useActionState(sendCommission, undefined);
  useSaved(state);
  const [pct, setPct] = useState(c.percentage);
  const [amount, setAmount] = useState(c.amount);
  const [status, setStatus] = useState(c.status);
  const n = Number(pct.replace(",", ".")), auto = dealValue && Number.isFinite(n) && pct !== "" ? Math.round(dealValue * n) / 100 : null;
  return (
    <ActionForm action={action} className="space-y-4">
      <input type="hidden" name="deal_id" value={dealId} /><input type="hidden" name="status" value={status} />
      <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4">
        <div><label htmlFor="cm-pc" className="lbl">Percentual</label><div className="relative"><input id="cm-pc" name="percentage" inputMode="decimal" value={pct} onChange={(e) => { setPct(e.target.value.replace(/[^\d.,]/g, "")); setAmount(""); }} className="field num !pr-9" placeholder="6" /><span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-tx2" aria-hidden="true">%</span></div></div>
        <Money id="cm-am" name="amount" label="Valor da comissão" value={amount} onChange={setAmount} placeholder={auto ? money(auto.toFixed(2).replace(".", ",").replace(/,00$/, "")) : "Calculado"} />
      </div>
      {auto !== null && amount === "" && <p className="hint !mt-2">{pct}% de {formatBRLTile(dealValue!)} dá {formatBRLTile(auto)}.</p>}
      <div><span className="lbl">Situação</span><div className="seg" role="group" aria-label="Situação da comissão">{Object.entries(commissionStatuses).map(([k, l]) => <button key={k} type="button" aria-pressed={status === k} onClick={() => setStatus(k)}>{l}</button>)}</div></div>
      <div><label htmlFor="cm-du" className="lbl">Quando deve receber</label><input id="cm-du" name="due" type="date" defaultValue={c.due} className="field" /></div>
      <div><label htmlFor="cm-no" className="lbl">Observações</label><input id="cm-no" name="notes" maxLength={2000} defaultValue={c.notes} className="field" /></div>
      <FormFeedback state={state?.error ? state : undefined} />
      <SubmitButton pending="Salvando">Salvar comissão</SubmitButton>
    </ActionForm>
  );
}

/** Comissão da negociação: o valor em destaque e "Recebi" com um toque. */
export function CommissionCard({ dealId, dealValue, c }: { dealId: string; dealValue: number | null; c: Commission }) {
  const [pending, start] = useTransition();
  // "Já recebi" vale na tela na hora, mesmo antes de os dados voltarem do servidor
  const [quick, setQuick] = useState<string | null>(null);
  useEffect(() => setQuick(null), [c.status, c.amount]);
  const status = quick ?? c.status, set = c.value !== null && c.value > 0;
  const got = () => {
    const fd = new FormData();
    Object.entries({ deal_id: dealId, percentage: c.percentage, amount: c.amount, status: "received", due: c.due, notes: c.notes }).forEach(([k, v]) => fd.set(k, v));
    setQuick("received");
    start(async () => {
      const r = await sendCommission(undefined, fd);
      if (r?.error) { setQuick(null); toast(r.error, { bad: true }); return; }
      toast("Comissão recebida");
    });
  };
  return (
    <section className="deep" aria-label="Comissão">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">{set ? <><p className="n !text-[clamp(1.375rem,8.2vw,2rem)]">{formatBRLTile(c.value!)}</p><p>{status === "received" ? "de comissão recebida" : status === "canceled" ? "comissão cancelada" : "de comissão prevista"}{c.percentage ? `, ${c.percentage}%` : ""}</p></> : <><p className="text-lg font-semibold text-[#EDF1F7]">Comissão</p><p className="text-[#AEBAC9]">Diga o percentual e a conta sai sozinha.</p></>}
          {set && (status === "received" ? c.receivedLabel : c.dueLabel) && <p className="mt-0.5 text-sm text-[#8B99AB]">{status === "received" ? `Em ${c.receivedLabel}` : `Para ${c.dueLabel}`}</p>}</div>
        <EditSheet label="Editar comissão" title="Comissão" trigger={set ? "Editar" : "Definir"} className="mini shrink-0 !text-[#EDF1F7] !shadow-[inset_0_0_0_1px_rgba(200,218,242,.28)]"><CommissionForm dealId={dealId} dealValue={dealValue} c={{ ...c, status }} /></EditSheet>
      </div>
      {set && status === "expected" && <button type="button" disabled={pending} className="mini mini-gold mt-4 !min-h-11" onClick={got}>{pending ? <span className="spin" /> : <CheckIcon size={18} strokeWidth={2.2} />}Já recebi</button>}
    </section>
  );
}

export function DeleteDealButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} className="mini mini-bad !min-h-11" onClick={async () => {
      if (!(await ask({ title: "Excluir esta negociação?", text: `“${name}” e a comissão dela são apagadas. Isso não tem volta.`, yes: "Excluir", danger: true }))) return;
      start(async () => { const r = await act(deleteDeal(id)); if (r.ok) { toast("Negociação excluída"); router.push("/app/negociacoes"); } else toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); });
    }}>{pending ? <span className="spin" /> : <TrashIcon size={17} />}Excluir</button>
  );
}
