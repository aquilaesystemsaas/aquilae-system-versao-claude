"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { savePlan, setOrgStatus, setPrivacyStatus, setSubscription } from "@/app/admin/actions";
import { moneyFrom } from "@/lib/money";
import { ask, toast } from "./ui/feedback";
import { Money, Toggle } from "./ui/inputs";

type R = { ok: boolean; error?: string };
function useRun() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<R>, okText: string) => start(async () => {
    const r = await fn();
    toast(r.ok ? okText : r.error ?? "Não deu certo. Tente de novo.", r.ok ? {} : { bad: true });
    if (r.ok) router.refresh();
  });
  return { pending, run };
}

export function OrgStatusControl({ orgId, status, allowed }: { orgId: string; status: string; allowed: boolean }) {
  const { pending, run } = useRun();
  if (!allowed) return <p className="hint">Seu perfil não pode suspender contas.</p>;
  const suspended = status !== "active";
  return (
    <button type="button" disabled={pending} className={`btn ${suspended ? "btn-gold" : "btn-danger"}`} onClick={async () => {
      if (!suspended && !(await ask({ title: "Suspender esta conta?", text: "O corretor perde o acesso e o site dele sai do ar. Você pode reativar depois.", yes: "Suspender", danger: true }))) return;
      run(() => setOrgStatus(orgId, suspended ? "active" : "suspended"), suspended ? "Conta reativada" : "Conta suspensa");
    }}>{pending && <span className="spin" />}{suspended ? "Reativar conta" : "Suspender conta"}</button>
  );
}

export function SubscriptionControl({ orgId, plans, planCode, status, trialEnds, allowed }: { orgId: string; plans: { code: string; name: string }[]; planCode: string; status: string; trialEnds: string; allowed: boolean }) {
  const { pending, run } = useRun();
  const [plan, setPlan] = useState(planCode || plans[0]?.code || "");
  const [st, setSt] = useState(status || "trialing");
  const [trial, setTrial] = useState(trialEnds);
  if (!allowed) return <p className="hint">Seu perfil não pode alterar planos.</p>;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="s-plan" className="lbl">Plano</label><select id="s-plan" value={plan} onChange={(e) => setPlan(e.target.value)} className="field">{plans.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}</select></div>
        <div><label htmlFor="s-st" className="lbl">Situação</label><select id="s-st" value={st} onChange={(e) => setSt(e.target.value)} className="field">{[["trialing", "Em teste"], ["active", "Ativa"], ["past_due", "Pagamento pendente"], ["canceled", "Cancelada"], ["expired", "Expirada"], ["suspended", "Suspensa"]].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div className="sm:col-span-2"><label htmlFor="s-tr" className="lbl">Fim do teste</label><input id="s-tr" type="date" value={trial} onChange={(e) => setTrial(e.target.value)} className="field" /></div>
      </div>
      <button type="button" disabled={pending} className="btn btn-gold" onClick={() => run(() => setSubscription(orgId, plan, st, trial), "Assinatura atualizada")}>{pending && <span className="spin" />}Salvar assinatura</button>
    </div>
  );
}

export type PlanRow = { id: string; code: string; name: string; description: string | null; price_monthly: number; price_yearly: number; trial_days: number; features: string[]; is_active: boolean; is_public: boolean };

export function PlanForm({ p, allowed }: { p: PlanRow; allowed: boolean }) {
  const { pending, run } = useRun();
  const [v, setV] = useState({ name: p.name, description: p.description ?? "", price_monthly: moneyFrom(p.price_monthly), price_yearly: moneyFrom(p.price_yearly), trial_days: String(p.trial_days), features: p.features.join("\n"), is_active: p.is_active, is_public: p.is_public });
  const set = (k: keyof typeof v, val: string | boolean) => setV((o) => ({ ...o, [k]: val }));
  return (
    <fieldset disabled={!allowed} className="space-y-4 disabled:opacity-70">
      <div><label htmlFor={`n-${p.id}`} className="lbl">Nome</label><input id={`n-${p.id}`} value={v.name} onChange={(e) => set("name", e.target.value)} className="field" maxLength={60} /></div>
      <div><label htmlFor={`d-${p.id}`} className="lbl">Descrição curta</label><input id={`d-${p.id}`} value={v.description} onChange={(e) => set("description", e.target.value)} className="field" maxLength={160} /></div>
      <div className="grid grid-cols-2 gap-4"><Money id={`pm-${p.id}`} label="Por mês" value={v.price_monthly} onChange={(x) => set("price_monthly", x)} /><Money id={`py-${p.id}`} label="Por ano" value={v.price_yearly} onChange={(x) => set("price_yearly", x)} /></div>
      <div><label htmlFor={`td-${p.id}`} className="lbl">Dias de teste grátis</label><input id={`td-${p.id}`} inputMode="numeric" value={v.trial_days} onChange={(e) => set("trial_days", e.target.value)} className="field" /></div>
      <div><label htmlFor={`f-${p.id}`} className="lbl">O que inclui, um item por linha</label><textarea id={`f-${p.id}`} rows={6} value={v.features} onChange={(e) => set("features", e.target.value)} className="field" /></div>
      <Toggle on={v.is_active} onChange={(x) => set("is_active", x)} title="Plano ativo" /><Toggle on={v.is_public} onChange={(x) => set("is_public", x)} title="Aparece no site" />
      {allowed && <button type="button" disabled={pending} className="btn btn-gold w-full" onClick={() => run(() => savePlan(p.id, v), "Plano salvo")}>{pending && <span className="spin" />}Salvar plano</button>}
    </fieldset>
  );
}

export function PrivacyStatusControl({ id, status }: { id: string; status: string }) {
  const { pending, run } = useRun();
  return (
    <div><label htmlFor={`ps-${id}`} className="sr-only">Situação do pedido</label>
      <select id={`ps-${id}`} defaultValue={status} disabled={pending} onChange={(e) => run(() => setPrivacyStatus(id, e.target.value), "Situação atualizada")} className="field"><option value="open">Aberto</option><option value="in_progress">Em andamento</option><option value="done">Resolvido</option><option value="rejected">Recusado</option></select></div>
  );
}
