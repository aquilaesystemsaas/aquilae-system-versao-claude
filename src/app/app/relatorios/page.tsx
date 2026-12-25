import type { Metadata } from "next";
import Link from "next/link";
import { BuildingIcon, ChartIcon } from "@/components/icons";
import { CreateButton } from "@/components/shell/create-button";
import { Empty, PageHead } from "@/components/ui/page";
import { coverOf, IMG } from "@/lib/photos";
import { createClient } from "@/lib/supabase/server";
import { formatBRLTile } from "@/lib/utils";
import { getWorkspace } from "@/lib/workspace";

export const metadata: Metadata = { title: "Relatórios" };

type Summary = {
  days: number; leads_total: number; leads_converted: number; leads_lost: number;
  leads_by_source: { name: string; count: number }[]; leads_by_week: { week: string; count: number }[];
  deals_won_count: number; deals_won_value: number; deals_lost_count: number; pipeline_open_count: number; pipeline_open_value: number;
  commission_expected: number; commission_overdue: number; commission_received: number;
  properties_by_status: Record<string, number>; visits_done: number; visits_scheduled: number;
  top_properties: { code: string; title: string; count: number }[];
};

const periods = [{ d: 30, label: "30 dias", text: "nos últimos 30 dias" }, { d: 90, label: "90 dias", text: "nos últimos 90 dias" }, { d: 365, label: "1 ano", text: "no último ano" }];
const propLabels: [string, string, string][] = [["published", "publicado", "publicados"], ["draft", "rascunho", "rascunhos"], ["hidden", "oculto", "ocultos"], ["sold", "vendido", "vendidos"], ["rented", "alugado", "alugados"], ["archived", "arquivado", "arquivados"]];
const day = (v: string | Date) => new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" }).format(typeof v === "string" ? new Date(`${v}T12:00:00Z`) : v);

/** As 12 últimas semanas, inclusive as que não tiveram nenhum lead. */
function weeks(rows: Summary["leads_by_week"]) {
  const by = new Map(rows.map((r) => [r.week, r.count])), now = new Date();
  const mon = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - ((now.getUTCDay() + 6) % 7)));
  return Array.from({ length: 12 }, (_, i) => { const k = new Date(mon.getTime() - (11 - i) * 7 * 86400000).toISOString().slice(0, 10); return { k, n: by.get(k) ?? 0 }; });
}

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  const ws = await getWorkspace();
  const sp = await searchParams;
  const days = periods.some((p) => String(p.d) === sp.dias) ? Number(sp.dias) : 30, period = periods.find((p) => p.d === days)!;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("report_summary", { p_org: ws.organization.id, p_days: days });
  const s = data as Summary | null;
  if (error || !s) return <><PageHead title="Relatórios" /><p role="alert" className="bad">Não foi possível carregar os relatórios. Atualize a página.</p></>;

  const codes = s.top_properties.map((p) => p.code);
  const { data: props } = codes.length ? await supabase.from("properties").select(`id, code, ${IMG}`).eq("organization_id", ws.organization.id).in("code", codes) : { data: [] };
  const found = new Map((props ?? []).map((p) => [p.code as string, { id: p.id as string, img: coverOf(p.images) }]));
  const wk = weeks(s.leads_by_week), top = Math.max(1, ...wk.map((w) => w.n)), anyLead = wk.some((w) => w.n > 0);
  const conv = s.leads_total > 0 ? Math.round((s.leads_converted / s.leads_total) * 100) : 0;
  const nothing = s.leads_total === 0 && s.deals_won_count === 0 && s.visits_done === 0 && !anyLead && !Number(s.commission_expected) && !Number(s.commission_received);
  const maxSrc = Math.max(1, ...s.leads_by_source.map((x) => x.count)), maxTop = Math.max(1, ...s.top_properties.map((x) => x.count));
  const late = Number(s.commission_overdue), stock = propLabels.filter(([k]) => s.properties_by_status[k]);
  const stats: [string, string, string | null][] = [
    [String(s.leads_total), s.leads_total === 1 ? "lead" : "leads", null],
    [String(s.leads_converted), s.leads_converted === 1 ? "virou cliente" : "viraram clientes", s.leads_total ? `${conv}% dos leads` : null],
    [String(s.visits_done), s.visits_done === 1 ? "visita feita" : "visitas feitas", s.visits_scheduled ? `mais ${s.visits_scheduled} ${s.visits_scheduled === 1 ? "marcada" : "marcadas"}` : null],
    [String(s.deals_won_count), s.deals_won_count === 1 ? "negócio fechado" : "negócios fechados", Number(s.deals_won_value) ? formatBRLTile(Number(s.deals_won_value)) : null],
  ];

  return (
    <>
      <PageHead title="Relatórios" />
      <nav aria-label="Período" className="seg mb-5 sm:max-w-sm">{periods.map((p) => <Link key={p.d} href={`/app/relatorios?dias=${p.d}`} aria-current={p.d === days ? "page" : undefined}>{p.label}</Link>)}</nav>
      {nothing ? <Empty icon={<ChartIcon size={24} />} title="Ainda sem números" text="Os números aparecem sozinhos conforme você registra leads, visitas e negócios."><CreateButton seed={{ kind: "lead" }} className="btn btn-gold">Cadastrar um lead</CreateButton></Empty> : (
        <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-10">
          <section className="deep" aria-label="Comissões">
            <p className="n">{formatBRLTile(Number(s.commission_received))}</p><p>de comissão recebida {period.text}</p>
            <dl className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,7.75rem),1fr))] gap-x-4 gap-y-3 border-t border-[rgba(163,187,219,.16)] pt-3.5 [&_dd]:text-[clamp(1rem,4.8vw,1.125rem)] [&_dd]:font-semibold [&_dd]:tracking-[-0.02em] [&_dt]:text-sm [&_dt]:text-[#AEBAC9] [&>div]:flex [&>div]:flex-col-reverse [&>div]:justify-end">
              <div><dt>a receber{late > 0 && <span className="block text-[#F19A91]">{formatBRLTile(late)} em atraso</span>}</dt><dd className="num">{formatBRLTile(Number(s.commission_expected))}</dd></div>
              <div><dt>em {s.pipeline_open_count === 1 ? "1 negócio aberto" : `${s.pipeline_open_count} negócios abertos`}</dt><dd className="num">{formatBRLTile(Number(s.pipeline_open_value))}</dd></div>
            </dl>
          </section>
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 lg:mt-3" aria-label={`Movimento ${period.text}`}>
            {stats.map(([n, l, h]) => <div key={l} className="flex flex-col-reverse justify-end border-l border-line pl-4 [&:nth-child(odd)]:border-l-0 [&:nth-child(odd)]:pl-0"><dt className="text-tx2">{l}{h && <span className="hint block">{h}</span>}</dt><dd className="num text-[1.875rem] font-medium leading-9 tracking-[-0.035em]">{n}</dd></div>)}
          </dl>

          <section aria-labelledby="r-sem" className="lg:col-span-2"><div className="sh"><h2 id="r-sem">Leads por semana</h2><span className="hint">12 semanas</span></div>
            {anyLead ? (
              <div className="bars h-44 !gap-1.5 sm:!gap-3" role="img" aria-label={`Leads por semana: ${wk.map((w) => `${day(w.k)}, ${w.n}`).join("; ")}`}>
                {wk.map((w, i) => <div key={w.k} className="bar" data-now={i === 11 ? "" : undefined} title={`Semana de ${day(w.k)}: ${w.n} ${w.n === 1 ? "lead" : "leads"}`}><em>{w.n || ""}</em><i style={{ height: `${w.n ? Math.max(6, (w.n / top) * 72) : 1.5}%`, animationDelay: `${i * 25}ms` }} /><span>{i === 11 ? "Esta" : i % 3 === 2 ? "" : i % 3 === 0 ? w.k.slice(8, 10) + "/" + w.k.slice(5, 7) : ""}</span></div>)}
              </div>
            ) : <p className="text-tx2">Nenhum lead nas últimas 12 semanas.</p>}
          </section>

          <section aria-labelledby="r-im"><div className="sh"><h2 id="r-im">Imóveis que mais chamam</h2></div>
            {s.top_properties.length ? (
              <ul className="rows rows-sm">{s.top_properties.map((x) => { const p = found.get(x.code); return (
                <li key={x.code} className="row">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p?.img ? <img src={p.img} alt="" loading="lazy" className="thumb" /> : <span className="thumb !flex items-center justify-center text-muted"><BuildingIcon size={20} /></span>}
                  <div className="min-w-0"><h3 className="truncate">{p ? <Link href={`/app/imoveis/${p.id}`} className="hit">{x.title}</Link> : x.title}</h3><span className="prog mt-2" aria-hidden="true"><i style={{ width: `${(x.count / maxTop) * 100}%` }} /></span></div>
                  <p className="num !text-tx"><strong className="font-semibold">{x.count}</strong> {x.count === 1 ? "lead" : "leads"}</p>
                </li>); })}</ul>
            ) : <p className="text-tx2">Nenhum lead veio por um imóvel {period.text}.</p>}
          </section>

          <section aria-labelledby="r-or"><div className="sh"><h2 id="r-or">De onde eles vêm</h2></div>
            {s.leads_by_source.length ? (
              <ul className="space-y-4">{s.leads_by_source.map((x) => <li key={x.name}><p className="flex items-baseline justify-between gap-3"><span className="font-semibold">{x.name}</span><span className="num text-tx2">{x.count}</span></p><span className="prog mt-2" aria-hidden="true"><i style={{ width: `${(x.count / maxSrc) * 100}%` }} /></span></li>)}</ul>
            ) : <p className="text-tx2">Nenhum lead {period.text}.</p>}
            {stock.length > 0 && <><div className="sh"><h2>Seus imóveis</h2><Link href="/app/imoveis">Ver todos</Link></div><p className="flex flex-wrap gap-x-5">{stock.map(([k, one, many]) => <Link key={k} href={`/app/imoveis?status=${k}`} className="inline-flex min-h-11 items-baseline gap-1.5 text-tx2 underline-offset-4 hover:underline"><strong className="num text-lg font-semibold text-tx">{s.properties_by_status[k]}</strong>{s.properties_by_status[k] === 1 ? one : many}</Link>)}</p></>}
          </section>
        </div>
      )}
    </>
  );
}
