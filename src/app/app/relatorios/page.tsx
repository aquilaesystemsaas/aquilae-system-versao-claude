import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { LeadsChart } from "@/components/leads-chart";
import { formatBRL, formatBRLTile } from "@/lib/utils";

export const metadata: Metadata = { title: "Relatórios" };

type Summary = {
  days: number; leads_total: number; leads_converted: number; leads_lost: number;
  leads_by_source: { name: string; count: number }[]; leads_by_week: { week: string; count: number }[];
  deals_won_count: number; deals_won_value: number; deals_lost_count: number; pipeline_open_count: number; pipeline_open_value: number;
  commission_expected: number; commission_overdue: number; commission_received: number;
  properties_by_status: Record<string, number>; visits_done: number; visits_scheduled: number;
  top_properties: { code: string; title: string; count: number }[];
};

const periods = [{ d: 30, label: "30 dias" }, { d: 90, label: "90 dias" }, { d: 365, label: "1 ano" }];
const propLabels: Record<string, string> = { published: "Publicados", draft: "Rascunhos", hidden: "Ocultos", sold: "Vendidos", rented: "Alugados", archived: "Arquivados" };

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="panel p-4 md:p-5">
      <dt className="text-xs text-muted sm:text-sm">{label}</dt>
      <dd className="mt-1 break-words font-display text-xl sm:text-2xl">{value}</dd>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function Bars({ rows, unit = "" }: { rows: { label: string; value: number }[]; unit?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate">{r.label}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><span className="block h-full rounded-full bg-[color:var(--c-bar)]" style={{ width: `${Math.max(r.value ? 4 : 0, (r.value / max) * 100)}%` }} /></span>
          <span className="tabular-nums text-muted">{r.value}{unit}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  const ws = await getWorkspace();
  const sp = await searchParams;
  const days = periods.some((p) => String(p.d) === sp.dias) ? Number(sp.dias) : 30;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("report_summary", { p_org: ws.organization.id, p_days: days });
  const s = data as Summary | null;

  if (error || !s) {
    return (
      <div>
        <h1 className="font-display text-3xl md:text-4xl">Relatórios</h1>
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Não foi possível carregar os relatórios agora. Tente novamente em instantes.</p>
      </div>
    );
  }

  const conv = s.leads_total > 0 ? Math.round((s.leads_converted / s.leads_total) * 100) : 0;
  const propRows = Object.entries(s.properties_by_status).map(([k, v]) => ({ label: propLabels[k] ?? k, value: v }));
  const nothing = s.leads_total === 0 && s.deals_won_count === 0 && s.visits_done === 0;
  const periodLabel = periods.find((p) => p.d === days)!.label;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl">Relatórios</h1>
          <p className="mt-1 text-muted">Números calculados a partir do que você registrou na Aquilae.</p>
        </div>
        <nav aria-label="Período" className="flex rounded-full border border-line bg-white p-1 text-sm">
          {periods.map((p) => (
            <Link key={p.d} href={`/app/relatorios?dias=${p.d}`} aria-current={p.d === days ? "page" : undefined}
              className={`rounded-full px-4 py-1.5 font-medium transition-colors ${p.d === days ? "bg-gold text-ink" : "text-muted hover:text-ink"}`}>{p.label}</Link>
          ))}
        </nav>
      </div>

      {nothing && <p className="rounded-2xl border border-dashed border-line bg-white p-5 text-muted">Ainda não há movimento neste período. Quando chegarem leads, visitas e negociações, os números aparecem aqui.</p>}

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
        <Tile label="Leads" value={String(s.leads_total)} hint={periodLabel} />
        <Tile label="Viraram clientes" value={String(s.leads_converted)} hint={s.leads_total ? `${conv}% dos leads` : undefined} />
        <Tile label="Visitas feitas" value={String(s.visits_done)} hint={`${s.visits_scheduled} agendadas`} />
        <Tile label="Negócios fechados" value={String(s.deals_won_count)} hint={s.deals_lost_count ? `${s.deals_lost_count} perdidos` : undefined} />
        <Tile label="Valor fechado" value={formatBRLTile(Number(s.deals_won_value))} />
        <Tile label="Comissões recebidas" value={formatBRLTile(Number(s.commission_received))} hint={periodLabel} />
      </dl>

      <section className="panel p-5 md:p-7" aria-labelledby="r-sem">
        <h2 id="r-sem" className="font-display text-2xl">Leads por semana</h2>
        <p className="mt-1 text-sm text-muted">Últimas 12 semanas.</p>
        <div className="mt-5"><LeadsChart data={s.leads_by_week} /></div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="panel p-5 md:p-7" aria-labelledby="r-or">
          <h2 id="r-or" className="font-display text-2xl">De onde vêm os leads</h2>
          <p className="mt-1 mb-5 text-sm text-muted">{periodLabel}.</p>
          {s.leads_by_source.length ? <Bars rows={s.leads_by_source.map((x) => ({ label: x.name, value: x.count }))} /> : <p className="text-muted">Nenhum lead neste período.</p>}
        </section>

        <section className="panel p-5 md:p-7" aria-labelledby="r-im">
          <h2 id="r-im" className="font-display text-2xl">Imóveis que mais geram contato</h2>
          <p className="mt-1 mb-5 text-sm text-muted">{periodLabel}.</p>
          {s.top_properties.length ? <Bars rows={s.top_properties.map((x) => ({ label: `${x.code} · ${x.title}`, value: x.count }))} /> : <p className="text-muted">Nenhum lead veio por um imóvel neste período.</p>}
        </section>

        <section className="panel p-5 md:p-7" aria-labelledby="r-com">
          <h2 id="r-com" className="font-display text-2xl">Negociações e comissões</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-muted">Negociações em andamento</dt><dd className="text-right font-medium">{s.pipeline_open_count} · {formatBRL(Number(s.pipeline_open_value))}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">Comissões a receber</dt><dd className="text-right font-medium">{formatBRL(Number(s.commission_expected))}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">Comissões atrasadas</dt><dd className={`text-right font-medium ${Number(s.commission_overdue) > 0 ? "text-red-700" : ""}`}>{formatBRL(Number(s.commission_overdue))}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">Comissões recebidas ({periodLabel})</dt><dd className="text-right font-medium">{formatBRL(Number(s.commission_received))}</dd></div>
          </dl>
        </section>

        <section className="panel p-5 md:p-7" aria-labelledby="r-st">
          <h2 id="r-st" className="font-display text-2xl">Seus imóveis</h2>
          <p className="mt-1 mb-5 text-sm text-muted">Situação atual.</p>
          {propRows.length ? <Bars rows={propRows} /> : <p className="text-muted">Nenhum imóvel cadastrado.</p>}
        </section>
      </div>
    </div>
  );
}
