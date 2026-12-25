import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { can, requireAdmin } from "@/lib/admin";
import { PlanForm, type PlanRow } from "@/components/admin-controls";
import { Tag } from "@/components/tag";
import { EditSheet } from "@/components/ui/edit-sheet";
import { Empty, PageHead } from "@/components/ui/page";
import { formatBRLTile } from "@/lib/utils";

export const metadata: Metadata = { title: "Planos" };

export default async function PlansAdminPage() {
  const a = await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("plans").select("id, code, name, description, price_monthly, price_yearly, trial_days, features, is_active, is_public").order("sort_order");
  const plans = (data ?? []).map((p) => ({ ...p, price_monthly: Number(p.price_monthly), price_yearly: Number(p.price_yearly), features: Array.isArray(p.features) ? (p.features as string[]) : [] })) as PlanRow[];
  const allowed = can.billing(a.role);
  return (
    <div className="narrow">
      <PageHead title="Planos" note={`O que mudar aqui aparece na página de planos.${allowed ? "" : " Seu perfil só pode ver."}`} />
      {plans.length === 0 ? <Empty title="Nenhum plano" text="Os planos cadastrados aparecem aqui." /> : (
        <ul className="space-y-4">
          {plans.map((p) => (
            <li key={p.id} className="panel box">
              <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 className="text-lg">{p.name}</h2><p className="hint">{p.description}</p></div>
                <EditSheet label={`Editar o plano ${p.name}`} title={p.name} trigger={allowed ? "Editar" : "Ver"} className="btn btn-sm btn-line"><PlanForm p={p} allowed={allowed} /></EditSheet></div>
              <p className="num mt-4 text-[1.75rem] font-medium leading-9 tracking-[-0.035em]">{formatBRLTile(p.price_monthly)}<span className="text-base font-medium tracking-normal text-tx2"> por mês</span></p>
              <p className="text-tx2">{formatBRLTile(p.price_yearly)} por ano, {p.trial_days} dias de teste</p>
              <p className="mt-3 flex flex-wrap gap-2"><Tag tone={p.is_active ? "green" : "gray"}>{p.is_active ? "Ativo" : "Desligado"}</Tag><Tag tone={p.is_public ? "blue" : "gray"}>{p.is_public ? "Aparece no site" : "Escondido do site"}</Tag></p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
