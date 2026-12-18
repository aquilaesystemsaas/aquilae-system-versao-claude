import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { can, requireAdmin } from "@/lib/admin";
import { PlanForm, type PlanRow } from "@/components/admin-controls";

export const metadata: Metadata = { title: "Planos" };

export default async function PlansAdminPage() {
  const a = await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("plans").select("id, code, name, description, price_monthly, price_yearly, trial_days, features, is_active, is_public").order("sort_order");
  const plans = (data ?? []).map((p) => ({ ...p, price_monthly: Number(p.price_monthly), price_yearly: Number(p.price_yearly), features: Array.isArray(p.features) ? (p.features as string[]) : [] })) as PlanRow[];
  const allowed = can.billing(a.role);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl md:text-4xl">Planos e preços</h1>
        <p className="mt-1 text-muted">O que você mudar aqui aparece na página inicial e na página de planos.{!allowed && " Seu perfil só pode ver."}</p>
      </div>
      {plans.length === 0 && <p className="text-muted">Nenhum plano encontrado.</p>}
      {plans.map((p) => (
        <section key={p.id} className="rounded-2xl border border-line bg-white p-5 md:p-7" aria-labelledby={`pl-${p.id}`}>
          <h2 id={`pl-${p.id}`} className="font-display mb-4 text-2xl">{p.name} <span className="text-sm font-sans text-muted">({p.code})</span></h2>
          <PlanForm p={p} allowed={allowed} />
        </section>
      ))}
    </div>
  );
}
