import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { formatBRLTile } from "@/lib/utils";
import { whatsappDigits } from "@/lib/site-shared";
import { getSiteUrl } from "@/lib/site-url";
import { appointmentTypes, appointmentTypeTones, dayKey, fmtDateTime, fmtDay, fmtTime, type AppointmentType } from "@/lib/crm";
import { rentalLabel, rentalState, rentalTones, type RentalRow } from "@/lib/rentals";
import { BrandBackdrop } from "@/components/brand-backdrop";
import { LeadsChart, type WeekCount } from "@/components/leads-chart";
import { CountUp } from "@/components/count-up";
import { Avatar } from "@/components/avatar";
import { Tag } from "@/components/tag";
import { BuildingIcon, CalendarIcon, ChevronRightIcon, DealIcon, FunnelIcon, GlobeIcon, WhatsAppIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Início" };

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

const CHART_WEEKS = 8;

function greeting(now: Date) {
  const h = Number(new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", hourCycle: "h23", timeZone: "America/Sao_Paulo" }).format(now));
  return h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default async function DashboardPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const org = ws.organization.id;
  const now = new Date();
  const today = dayKey(now);
  const tomorrow = dayKey(new Date(now.getTime() + 86400000));
  const endToday = new Date(`${today}T23:59:59-03:00`).toISOString();
  const [{ data, error }, { data: report }, { data: site }, { data: recent }, { data: dueTasks }, { data: nextApps }, { data: rents }] = await Promise.all([
    supabase.rpc("dashboard_summary", { p_org: org }),
    supabase.rpc("report_summary", { p_org: org, p_days: 30 }),
    supabase.from("sites").select("slug, is_published, creci, broker_name").eq("organization_id", org).maybeSingle(),
    supabase.from("leads").select("id, name, phone, whatsapp, status, created_at, message, stage:deal_stages(name, color)").eq("organization_id", org).neq("status", "spam").order("created_at", { ascending: false }).limit(5),
    supabase.from("tasks").select("id, title, due_at").eq("organization_id", org).eq("status", "pending").lte("due_at", endToday).order("due_at").limit(5),
    supabase.from("appointments").select("id, title, type, starts_at").eq("organization_id", org).eq("status", "scheduled").gte("starts_at", now.toISOString()).order("starts_at").limit(4),
    supabase.from("rentals_view").select("id, property_label, tenant_name, status, next_due, days_to_due, overdue_count").eq("organization_id", org).eq("status", "active").lte("days_to_due", 3).order("next_due").limit(4),
  ]);
  const s = data as Summary | null;
  const weeks = ((report as { leads_by_week?: WeekCount[] } | null)?.leads_by_week ?? []) as WeekCount[];
  const chartFrom = dayKey(new Date(now.getTime() - CHART_WEEKS * 7 * 86400000));
  const chartTotal = weeks.filter((w) => w.week > chartFrom).reduce((n, w) => n + w.count, 0);
  const siteUrl = site ? `${getSiteUrl()}/s/${site.slug}` : null;
  const overdue = (dueTasks ?? []).filter((t) => t.due_at && new Date(t.due_at as string).getTime() < now.getTime()).length;
  const rentRows = (rents ?? []) as Pick<RentalRow, "id" | "property_label" | "tenant_name" | "status" | "next_due" | "days_to_due">[];
  const lateRents = rentRows.filter((r) => rentalState(r) === "late").length;
  const visitsToday = (nextApps ?? []).filter((a) => dayKey(a.starts_at as string) === today).length;
  const when = (v: string) => { const k = dayKey(v); return k === today ? `Hoje, ${fmtTime(v)}` : k === tomorrow ? `Amanhã, ${fmtTime(v)}` : fmtDateTime(v); };

  const notes = s ? [
    s.leads_new > 0 ? plural(s.leads_new, "lead novo", "leads novos") : null,
    visitsToday > 0 ? plural(visitsToday, "compromisso hoje", "compromissos hoje") : null,
    lateRents > 0 ? plural(lateRents, "aluguel vencido", "aluguéis vencidos") : null,
    overdue > 0 ? plural(overdue, "tarefa atrasada", "tarefas atrasadas") : null,
  ].filter(Boolean) as string[] : [];
  const noteText = notes.length ? `Você tem ${notes.length > 1 ? `${notes.slice(0, -1).join(", ")} e ${notes[notes.length - 1]}` : notes[0]}.` : "Tudo em dia por aqui.";

  const kpis = s ? [
    { href: "/app/leads", Icon: FunnelIcon, value: s.leads_new, label: s.leads_new === 1 ? "Lead novo" : "Leads novos", hint: `${s.leads_last_30_days} em 30 dias` },
    { href: "/app/agenda", Icon: CalendarIcon, value: s.visits_upcoming, label: s.visits_upcoming === 1 ? "Visita marcada" : "Visitas marcadas", hint: plural(s.tasks_pending, "tarefa pendente", "tarefas pendentes") },
    { href: "/app/negociacoes", Icon: DealIcon, value: s.deals_open, label: s.deals_open === 1 ? "Negócio em andamento" : "Negócios em andamento", hint: plural(s.deals_won, "concluído", "concluídos") },
    { href: "/app/imoveis", Icon: BuildingIcon, value: s.properties_published, label: s.properties_published === 1 ? "Imóvel publicado" : "Imóveis publicados", hint: plural(s.properties_total, "cadastrado", "cadastrados") },
  ] : [];
  const empty = s && s.properties_total === 0 && s.leads_last_30_days === 0;
  const todo = (dueTasks ?? []).length > 0 || (nextApps ?? []).length > 0 || rentRows.length > 0;

  return (
    <div className="mx-auto max-w-6xl space-y-5 md:space-y-6">
      <header className="panel relative isolate overflow-hidden px-5 pb-5 pt-6 sm:px-8 sm:pb-7 sm:pt-8">
        <BrandBackdrop mark="top" corners="bottom" />
        <p className="text-sm text-muted first-letter:uppercase">{fmtDay(now)}</p>
        <h1 className="mt-1 font-display text-[1.75rem] leading-tight sm:text-4xl">{greeting(now)}, <span className="text-accent">{ws.fullName.split(" ")[0]}.</span></h1>
        <p className="mt-1.5 max-w-md text-tx2">{noteText}</p>
        <nav aria-label="Atalhos" className="mt-5 flex flex-wrap gap-2.5">
          <Link href="/app/imoveis/novo" className="btn btn-gold !px-5 !py-2.5">+ Novo imóvel</Link>
          {site?.is_published && siteUrl
            ? <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="btn btn-dark !px-5 !py-2.5"><GlobeIcon size={18} />Ver meu site<span className="sr-only"> (nova aba)</span></a>
            : <Link href="/app/site" className="btn btn-dark !px-5 !py-2.5"><GlobeIcon size={18} />Publicar meu site</Link>}
        </nav>
      </header>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">Não foi possível carregar os indicadores. Atualize a página.</p>}

      {s && (
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4" aria-label="Seus números">
          {kpis.map((k) => (
            <li key={k.href} className="flex">
              <Link href={k.href} className="panel kpi w-full">
                <span className="kpi-icon"><k.Icon size={20} /></span>
                <span>
                  <span className="block font-display text-4xl leading-none sm:text-5xl"><CountUp value={k.value} /></span>
                  <span className="mt-2 block text-sm font-semibold leading-snug">{k.label}</span>
                  <span className="mt-0.5 block text-xs text-muted">{k.hint}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {empty && (
        <section className="panel p-5 sm:p-7" aria-labelledby="comecar">
          <h2 id="comecar" className="font-display text-xl sm:text-2xl">Comece por aqui</h2>
          <ol className="mt-3 divide-y divide-line">
            {([
              [Boolean(site?.creci && site?.broker_name), "Complete os dados do seu site", "/app/site"],
              [Boolean(s && s.properties_total > 0), "Cadastre seu primeiro imóvel", "/app/imoveis/novo"],
              [Boolean(site?.is_published), "Publique seu site", "/app/site"],
            ] as const).map(([done, label, href]) => (
              <li key={label}>
                <Link href={href} className="group flex min-h-14 items-center gap-3 py-2">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-emerald-600 text-white" : "bg-line text-muted"}`} aria-hidden="true">{done ? "✓" : "•"}</span>
                  <span className={`flex-1 font-medium ${done ? "text-muted" : ""}`}>{label}{done && <span className="sr-only"> (concluído)</span>}</span>
                  <ChevronRightIcon size={18} className="text-muted transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="grid gap-5 md:gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className="panel flex flex-col p-5 sm:p-7" aria-labelledby="semanas">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="semanas" className="font-display text-xl sm:text-2xl">Leads por semana</h2>
              <p className="mt-0.5 text-sm text-muted">{plural(chartTotal, "lead", "leads")} nas últimas {CHART_WEEKS} semanas</p>
            </div>
            <Link href="/app/relatorios" className="chip-btn shrink-0">Relatórios</Link>
          </div>
          {chartTotal > 0
            ? <div className="mt-5 flex-1"><LeadsChart data={weeks} weeks={CHART_WEEKS} className="h-44 lg:h-full lg:min-h-48" /></div>
            : <p className="mt-5 flex flex-1 items-center justify-center rounded-xl border border-dashed border-line px-4 py-10 text-center text-sm text-muted">Quando os contatos começarem a chegar pelo seu site, o gráfico aparece aqui.</p>}
        </section>

        <section className="panel p-5 sm:p-7" aria-labelledby="hoje">
          <div className="flex items-center justify-between gap-3">
            <h2 id="hoje" className="font-display text-xl sm:text-2xl">Para fazer</h2>
            <Link href="/app/agenda" className="chip-btn shrink-0">Agenda</Link>
          </div>
          {todo ? (
            <ul className="mt-2 divide-y divide-line">
              {(dueTasks ?? []).map((t) => {
                const late = Boolean(t.due_at && new Date(t.due_at as string).getTime() < now.getTime());
                return (
                  <li key={t.id}>
                    <Link href="/app/agenda" className="block py-3">
                      <span className="block font-semibold leading-snug">{t.title}</span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted"><Tag tone={late ? "red" : "blue"}>{late ? "Atrasada" : "Tarefa"}</Tag>{t.due_at ? when(t.due_at as string) : ""}</span>
                    </Link>
                  </li>
                );
              })}
              {rentRows.map((r) => (
                <li key={r.id}>
                  <Link href={`/app/alugueis/${r.id}`} className="block py-3">
                    <span className="block font-semibold leading-snug">Aluguel · {r.property_label}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted"><Tag tone={rentalTones[rentalState(r)]}>{rentalLabel(r)}</Tag>{r.tenant_name}</span>
                  </Link>
                </li>
              ))}
              {(nextApps ?? []).map((a) => (
                <li key={a.id}>
                  <Link href="/app/agenda" className="block py-3">
                    <span className="block font-semibold leading-snug">{a.title}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted"><Tag tone={appointmentTypeTones[a.type as AppointmentType]}>{appointmentTypes[a.type as AppointmentType] ?? a.type}</Tag>{when(a.starts_at as string)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">Nada para hoje. As visitas e tarefas que você marcar aparecem aqui.</p>}
        </section>
      </div>

      <section className="panel p-5 sm:p-7" aria-labelledby="ultimos">
        <div className="flex items-center justify-between gap-3">
          <h2 id="ultimos" className="font-display text-xl sm:text-2xl">Últimos leads</h2>
          <Link href="/app/leads" className="chip-btn shrink-0">Ver todos</Link>
        </div>
        {recent && recent.length > 0 ? (
          <ul className="mt-2 divide-y divide-line">
            {recent.map((l) => {
              const wa = whatsappDigits(l.whatsapp ?? l.phone);
              const stage = l.stage as unknown as { name: string; color: string | null } | null;
              return (
                <li key={l.id} className="flex items-center gap-3">
                  <Link href={`/app/leads/${l.id}`} className="flex min-w-0 flex-1 items-center gap-3.5 py-3.5">
                    <Avatar name={l.name} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{l.name}</span>
                      <span className="block truncate text-sm text-muted">{l.message || (l.phone ?? l.whatsapp) || "Sem mensagem"}</span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                        {l.status === "new" ? <Tag tone="gold">Novo</Tag> : stage ? <Tag color={stage.color}>{stage.name}</Tag> : null}
                        {when(l.created_at as string)}
                      </span>
                    </span>
                  </Link>
                  {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" aria-label={`Chamar ${l.name} no WhatsApp (nova aba)`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold text-ink transition-colors hover:bg-gold-light"><WhatsAppIcon size={20} /></a>}
                </li>
              );
            })}
          </ul>
        ) : <p className="mt-4 rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">Quando alguém falar com você pelo site, aparece aqui.</p>}
      </section>

      {s && Number(s.sales_total_value) > 0 && (
        <Link href="/app/negociacoes" className="panel flex items-center justify-between gap-4 p-5 transition-colors hover:border-gold sm:p-7">
          <span>
            <span className="block text-sm text-muted">Total em negócios concluídos</span>
            <span className="mt-1 block font-display text-2xl text-accent sm:text-4xl">{formatBRLTile(Number(s.sales_total_value))}</span>
          </span>
          <ChevronRightIcon size={20} className="shrink-0 text-muted" />
        </Link>
      )}
    </div>
  );
}
