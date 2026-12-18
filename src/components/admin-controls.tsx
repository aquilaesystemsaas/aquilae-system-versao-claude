"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { savePlan, setOrgStatus, setPrivacyStatus, setSubscription } from "@/app/admin/actions";

type R = { ok: boolean; error?: string };
function useRun() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const run = (fn: () => Promise<R>, okText: string) => start(async () => {
    const r = await fn();
    setMsg({ ok: r.ok, text: r.ok ? okText : r.error ?? "Erro." });
    if (r.ok) router.refresh();
  });
  const note = <span role={msg?.ok === false ? "alert" : "status"} className={`block text-sm ${msg?.ok === false ? "text-red-700" : "text-muted"}`}>{msg?.text}</span>;
  return { pending, run, note };
}

export function OrgStatusControl({ orgId, status, allowed }: { orgId: string; status: string; allowed: boolean }) {
  const { pending, run, note } = useRun();
  if (!allowed) return <p className="text-sm text-muted">Seu perfil não pode suspender contas.</p>;
  const suspended = status !== "active";
  return (
    <div className="space-y-2">
      <button type="button" disabled={pending} className={suspended ? "btn btn-gold" : "btn btn-dark"}
        onClick={() => { if (!suspended && !window.confirm("Suspender esta conta? O corretor perde o acesso e o site dele sai do ar.")) return; run(() => setOrgStatus(orgId, suspended ? "active" : "suspended"), suspended ? "Conta reativada." : "Conta suspensa."); }}>
        {pending ? "Aguarde..." : suspended ? "Reativar conta" : "Suspender conta"}
      </button>
      {note}
    </div>
  );
}

export function SubscriptionControl({ orgId, plans, planCode, status, trialEnds, allowed }: { orgId: string; plans: { code: string; name: string }[]; planCode: string; status: string; trialEnds: string; allowed: boolean }) {
  const { pending, run, note } = useRun();
  const [plan, setPlan] = useState(planCode || plans[0]?.code || "");
  const [st, setSt] = useState(status || "trialing");
  const [trial, setTrial] = useState(trialEnds);
  if (!allowed) return <p className="text-sm text-muted">Seu perfil não pode alterar planos.</p>;
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5"><label htmlFor="s-plan" className="text-sm font-medium">Plano</label>
          <select id="s-plan" value={plan} onChange={(e) => setPlan(e.target.value)} className="field">{plans.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}</select></div>
        <div className="space-y-1.5"><label htmlFor="s-st" className="text-sm font-medium">Situação</label>
          <select id="s-st" value={st} onChange={(e) => setSt(e.target.value)} className="field">
            {[["trialing", "Em teste"], ["active", "Ativa"], ["past_due", "Pagamento pendente"], ["canceled", "Cancelada"], ["expired", "Expirada"], ["suspended", "Suspensa"]].map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select></div>
        <div className="space-y-1.5"><label htmlFor="s-tr" className="text-sm font-medium">Fim do teste</label>
          <input id="s-tr" type="date" value={trial} onChange={(e) => setTrial(e.target.value)} className="field" /></div>
      </div>
      <button type="button" disabled={pending} className="btn btn-gold !py-2.5" onClick={() => run(() => setSubscription(orgId, plan, st, trial), "Assinatura atualizada.")}>{pending ? "Salvando..." : "Salvar assinatura"}</button>
      {note}
    </div>
  );
}

export type PlanRow = { id: string; code: string; name: string; description: string | null; price_monthly: number; price_yearly: number; trial_days: number; features: string[]; is_active: boolean; is_public: boolean };

export function PlanForm({ p, allowed }: { p: PlanRow; allowed: boolean }) {
  const { pending, run, note } = useRun();
  const [v, setV] = useState({ name: p.name, description: p.description ?? "", price_monthly: String(p.price_monthly).replace(".", ","), price_yearly: String(p.price_yearly).replace(".", ","), trial_days: String(p.trial_days), features: p.features.join("\n"), is_active: p.is_active, is_public: p.is_public });
  const set = (k: keyof typeof v, val: string | boolean) => setV((o) => ({ ...o, [k]: val }));
  return (
    <fieldset disabled={!allowed} className="space-y-4 disabled:opacity-70">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5"><label htmlFor={`n-${p.id}`} className="text-sm font-medium">Nome</label><input id={`n-${p.id}`} value={v.name} onChange={(e) => set("name", e.target.value)} className="field" maxLength={60} /></div>
        <div className="space-y-1.5"><label htmlFor={`d-${p.id}`} className="text-sm font-medium">Descrição curta</label><input id={`d-${p.id}`} value={v.description} onChange={(e) => set("description", e.target.value)} className="field" maxLength={160} /></div>
        <div className="space-y-1.5"><label htmlFor={`pm-${p.id}`} className="text-sm font-medium">Preço por mês (R$)</label><input id={`pm-${p.id}`} inputMode="decimal" value={v.price_monthly} onChange={(e) => set("price_monthly", e.target.value)} className="field" /></div>
        <div className="space-y-1.5"><label htmlFor={`py-${p.id}`} className="text-sm font-medium">Preço por ano (R$)</label><input id={`py-${p.id}`} inputMode="decimal" value={v.price_yearly} onChange={(e) => set("price_yearly", e.target.value)} className="field" /></div>
        <div className="space-y-1.5"><label htmlFor={`td-${p.id}`} className="text-sm font-medium">Dias de teste grátis</label><input id={`td-${p.id}`} inputMode="numeric" value={v.trial_days} onChange={(e) => set("trial_days", e.target.value)} className="field" /></div>
      </div>
      <div className="space-y-1.5"><label htmlFor={`f-${p.id}`} className="text-sm font-medium">O que inclui (um item por linha)</label><textarea id={`f-${p.id}`} rows={5} value={v.features} onChange={(e) => set("features", e.target.value)} className="field" /></div>
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={v.is_active} onChange={(e) => set("is_active", e.target.checked)} /> Plano ativo</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={v.is_public} onChange={(e) => set("is_public", e.target.checked)} /> Aparece no site</label>
      </div>
      {allowed && <button type="button" disabled={pending} className="btn btn-gold !py-2.5" onClick={() => run(() => savePlan(p.id, v), "Plano salvo.")}>{pending ? "Salvando..." : "Salvar plano"}</button>}
      {note}
    </fieldset>
  );
}

export function PrivacyStatusControl({ id, status }: { id: string; status: string }) {
  const { pending, run, note } = useRun();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label htmlFor={`ps-${id}`} className="sr-only">Situação do pedido</label>
      <select id={`ps-${id}`} defaultValue={status} disabled={pending} onChange={(e) => run(() => setPrivacyStatus(id, e.target.value), "Atualizado.")} className="field !w-auto">
        <option value="open">Aberto</option><option value="in_progress">Em andamento</option><option value="done">Resolvido</option><option value="rejected">Recusado</option>
      </select>
      {note}
    </div>
  );
}
