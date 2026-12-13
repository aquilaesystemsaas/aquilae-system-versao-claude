import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { formatBRL } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

type Summary = {
  properties_total: number;
  properties_published: number;
  leads_new: number;
  leads_last_30_days: number;
  deals_open: number;
  deals_won: number;
  sales_total_value: number;
  visits_upcoming: number;
  tasks_pending: number;
};

export default async function DashboardPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("dashboard_summary", { p_org: ws.organization.id });
  const s = data as Summary | null;

  const cards = s
    ? [
        { label: "Imóveis cadastrados", value: s.properties_total },
        { label: "Imóveis publicados", value: s.properties_published },
        { label: "Leads novos", value: s.leads_new },
        { label: "Leads nos últimos 30 dias", value: s.leads_last_30_days },
        { label: "Negociações abertas", value: s.deals_open },
        { label: "Negócios concluídos", value: s.deals_won },
        { label: "Visitas agendadas", value: s.visits_upcoming },
        { label: "Tarefas pendentes", value: s.tasks_pending },
      ]
    : [];
  const empty = s && s.properties_total === 0 && s.leads_last_30_days === 0;

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-4xl md:text-5xl">Olá, {ws.fullName.split(" ")[0]}</h1>
      <p className="mt-2 text-muted">
        {ws.organization.name}{ws.subscription?.plan_name ? ` · Plano ${ws.subscription.plan_name}` : ""}
      </p>

      {error && <p role="alert" className="mt-8 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Não foi possível carregar os indicadores. Atualize a página.</p>}

      {s && (
        <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
          {cards.map((c) => (
            <div key={c.label} className="bg-white p-5">
              <dd className="font-display text-4xl">{c.value}</dd>
              <dt className="mt-1 text-xs text-muted">{c.label}</dt>
            </div>
          ))}
          <div className="col-span-2 bg-ink p-5 text-paper md:col-span-4">
            <dd className="font-display text-4xl text-gold-light">{formatBRL(Number(s.sales_total_value))}</dd>
            <dt className="mt-1 text-xs text-paper/60">Valor total em negócios concluídos</dt>
          </div>
        </dl>
      )}

      {empty && (
        <section className="mt-10 rounded-2xl border border-dashed border-gold/60 bg-white p-8">
          <h2 className="font-display text-2xl">Sua conta está pronta</h2>
          <p className="mt-2 max-w-xl text-muted">
            Os indicadores aparecem aqui assim que você tiver imóveis e leads. O cadastro de imóveis é a próxima etapa do desenvolvimento.
          </p>
        </section>
      )}
    </div>
  );
}
