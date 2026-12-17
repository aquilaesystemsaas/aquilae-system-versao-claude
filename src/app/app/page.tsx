import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import Link from "next/link";
import { formatBRL } from "@/lib/utils";
import { whatsappDigits } from "@/lib/site-shared";
import { getSiteUrl } from "@/lib/site-url";
import { appointmentTypes, dayKey, fmtDateTime } from "@/lib/crm";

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
  const endToday = new Date(`${dayKey(new Date())}T23:59:59-03:00`).toISOString();
  const [{ data: site }, { data: recent }, { data: dueTasks }, { data: nextApps }] = await Promise.all([
    supabase.from("sites").select("slug, is_published, creci, broker_name").eq("organization_id", ws.organization.id).maybeSingle(),
    supabase.from("leads").select("id, name, phone, whatsapp, status, created_at, message").order("created_at", { ascending: false }).limit(5),
    supabase.from("tasks").select("id, title, due_at").eq("organization_id", ws.organization.id).eq("status", "pending").lte("due_at", endToday).order("due_at").limit(5),
    supabase.from("appointments").select("id, title, type, starts_at").eq("organization_id", ws.organization.id).eq("status", "scheduled").gte("starts_at", new Date().toISOString()).order("starts_at").limit(4),
  ]);
  const siteUrl = site ? `${getSiteUrl()}/s/${site.slug}` : null;
  const when = (v: string) => new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(v));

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
      <h1 className="font-display text-3xl md:text-5xl">Olá, {ws.fullName.split(" ")[0]}</h1>
      <p className="mt-2 text-muted">
        {ws.organization.name}{ws.subscription?.plan_name ? ` · Plano ${ws.subscription.plan_name}` : ""}
      </p>

      <nav aria-label="Atalhos" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link href="/app/imoveis/novo" className="btn btn-gold">+ Novo imóvel</Link>
        <Link href="/app/leads" className="btn btn-dark">Ver leads{s && s.leads_new > 0 ? ` (${s.leads_new})` : ""}</Link>
        <Link href="/app/site" className="btn btn-ghost-dark">Meu site</Link>
        {site?.is_published && siteUrl
          ? <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-dark">Abrir meu site<span className="sr-only"> (nova aba)</span></a>
          : <Link href="/app/site" className="btn btn-ghost-dark">Publicar site</Link>}
      </nav>

      {error && <p role="alert" className="mt-8 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Não foi possível carregar os indicadores. Atualize a página.</p>}

      {s && (
        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
          {cards.map((c) => (
            <div key={c.label} className="bg-white p-5">
              <dd className="font-display text-3xl md:text-4xl">{c.value}</dd>
              <dt className="mt-1 text-sm text-muted">{c.label}</dt>
            </div>
          ))}
          <div className="col-span-2 bg-ink p-5 text-paper md:col-span-4">
            <dd className="font-display text-3xl text-gold-light md:text-4xl">{formatBRL(Number(s.sales_total_value))}</dd>
            <dt className="mt-1 text-sm text-paper/70">Valor total em negócios concluídos</dt>
          </div>
        </dl>
      )}

      {empty && (
        <section className="mt-8 rounded-2xl border border-dashed border-gold/60 bg-white p-6 md:p-8" aria-labelledby="comecar">
          <h2 id="comecar" className="font-display text-2xl">Comece por aqui</h2>
          <ol className="mt-4 space-y-3">
            {[
              [Boolean(site?.creci && site?.broker_name), "Complete os dados do seu site", "/app/site"],
              [Boolean(s && s.properties_total > 0), "Cadastre seu primeiro imóvel", "/app/imoveis/novo"],
              [Boolean(site?.is_published), "Publique seu site", "/app/site"],
            ].map(([done, label, href]) => (
              <li key={label as string} className="flex items-center gap-3">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-emerald-600 text-white" : "bg-line text-muted"}`} aria-hidden="true">{done ? "✓" : "•"}</span>
                <Link href={href as string} className="min-h-11 flex-1 py-2.5 font-medium underline-offset-2 hover:underline">{label as string}{done && <span className="sr-only"> (concluído)</span>}</Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      {((dueTasks ?? []).length > 0 || (nextApps ?? []).length > 0) && (
        <section className="mt-10" aria-labelledby="hoje">
          <div className="mb-3 flex items-end justify-between">
            <h2 id="hoje" className="font-display text-2xl">Para fazer</h2>
            <Link href="/app/agenda" className="min-h-11 py-2.5 text-sm font-semibold underline">Abrir agenda</Link>
          </div>
          <ul className="space-y-2">
            {(nextApps ?? []).map((a) => (
              <li key={a.id} className="rounded-2xl border border-line bg-white p-4">
                <p className="font-semibold">{a.title}</p>
                <p className="text-sm text-muted">{fmtDateTime(a.starts_at as string)} · {appointmentTypes[a.type as keyof typeof appointmentTypes] ?? a.type}</p>
              </li>
            ))}
            {(dueTasks ?? []).map((t) => (
              <li key={t.id} className="rounded-2xl border border-line bg-white p-4">
                <p className="font-semibold">{t.title}</p>
                <p className={`text-sm ${t.due_at && new Date(t.due_at as string).getTime() < Date.now() ? "font-semibold text-red-700" : "text-muted"}`}>{t.due_at && new Date(t.due_at as string).getTime() < Date.now() ? "Atrasada · " : "Hoje · "}{t.due_at ? fmtDateTime(t.due_at as string) : ""}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10" aria-labelledby="ultimos">
        <div className="mb-3 flex items-end justify-between">
          <h2 id="ultimos" className="font-display text-2xl">Últimos leads</h2>
          <Link href="/app/leads" className="min-h-11 py-2.5 text-sm font-semibold underline">Ver todos</Link>
        </div>
        {recent && recent.length > 0 ? (
          <ul className="space-y-3">
            {recent.map((l) => {
              const wa = whatsappDigits(l.whatsapp ?? l.phone);
              return (
                <li key={l.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{l.name}{l.status === "new" && <span className="ml-2 rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-ink">novo</span>}</p>
                    <p className="truncate text-sm text-muted">{l.message || (l.phone ?? l.whatsapp) || ""}</p>
                    <p className="text-xs text-muted">{when(l.created_at as string)}</p>
                  </div>
                  {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="btn btn-gold !px-4 !py-2.5">WhatsApp<span className="sr-only"> com {l.name} (nova aba)</span></a>}
                </li>
              );
            })}
          </ul>
        ) : <p className="rounded-2xl bg-white p-5 text-muted ring-1 ring-line">Quando alguém falar com você pelo site, aparece aqui.</p>}
      </section>
    </div>
  );
}
