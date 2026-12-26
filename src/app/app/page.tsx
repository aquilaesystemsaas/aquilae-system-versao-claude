import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { City } from "@/components/city";
import { Countdown, DayLine, DayRuler, type DayItem } from "@/components/home/day";
import { Waiting, type Wait } from "@/components/home/waiting";
import { BuildingIcon, CalendarIcon, CameraIcon, CheckIcon, ChevronRightIcon, GlobeIcon, OpenIcon, PenIcon, PlusIcon, RouteIcon, SendIcon, SmartphoneIcon, UserIcon, WhatsAppIcon } from "@/components/icons";
import { ShareLink } from "@/components/share-link";
import { CreateButton } from "@/components/shell/create-button";
import { Empty, SecHead } from "@/components/ui/page";
import { ago, appointmentTypes, dayKey, firstName, fmtDay, fmtTime, greeting, shortName, shortStage, type AppointmentType } from "@/lib/crm";
import { coverOf, IMG } from "@/lib/photos";
import { rentalLabel, rentalState, reminderLink, type RentalRow } from "@/lib/rentals";
import { whatsappDigits } from "@/lib/site-shared";
import { createClient } from "@/lib/supabase/server";
import { formatBRLTile } from "@/lib/utils";
import { getWorkspace } from "@/lib/workspace";

export const metadata: Metadata = { title: "Início" };

type Person = { id: string; full_name?: string; name?: string; phone: string | null; whatsapp: string | null } | null;
type Prop = { id: string; title: string; slug: string; neighborhood: string | null; street?: string | null; number?: string | null; city?: string | null; state?: string | null; images: unknown } | null;
type App = { id: string; title: string; type: string; starts_at: string; ends_at: string | null; location: string | null; status: "scheduled" | "done" | "no_show"; contact: Person; lead: Person; property: Prop };
type Summary = { properties_total: number; properties_published: number; leads_last_30_days: number; deals_open: number; deals_won: number; sales_total_value: number };
type Week = { week: string; count: number };

const APP = `id, title, type, starts_at, ends_at, location, status, contact:contacts(id, full_name, phone, whatsapp), lead:leads(id, name, phone, whatsapp), property:properties(id, title, slug, neighborhood, street, number, city, state, ${IMG})`;
const nextLabel: Record<string, string> = { visit: "Sua próxima visita", meeting: "Sua próxima reunião", call: "Sua próxima ligação", signing: "Sua próxima assinatura", other: "Seu próximo compromisso" };
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const personOf = (a: App) => a.contact?.full_name ?? a.lead?.name ?? null;
const waOf = (a: App) => whatsappDigits(a.contact?.whatsapp ?? a.contact?.phone ?? a.lead?.whatsapp ?? a.lead?.phone);
const fileOf = (a: App) => (a.contact ? `/app/contatos/${a.contact.id}` : a.lead ? `/app/leads/${a.lead.id}` : null);

export default async function HomePage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const org = ws.organization.id;
  const now = new Date(), iso = now.toISOString(), today = dayKey(now), tomorrow = dayKey(new Date(now.getTime() + 86400000));
  const from = new Date(`${today}T00:00:00-03:00`).toISOString(), to = new Date(`${today}T23:59:59-03:00`).toISOString();
  const month = new Date(now.getTime() - 30 * 86400000).toISOString();

  const [sum, rep, siteR, dayR, nextR, leadsR, stagesR, dealsR, rentsR, rentImgs, subsR, tasksR, wantedR, propsR, pushR] = await Promise.all([
    supabase.rpc("dashboard_summary", { p_org: org }),
    supabase.rpc("report_summary", { p_org: org, p_days: 30 }),
    supabase.from("sites").select("slug, is_published, creci, broker_name, about").eq("organization_id", org).maybeSingle(),
    supabase.from("appointments").select(APP).eq("organization_id", org).in("status", ["scheduled", "done", "no_show"]).gte("starts_at", from).lte("starts_at", to).order("starts_at").limit(20),
    supabase.from("appointments").select(APP).eq("organization_id", org).eq("status", "scheduled").gte("starts_at", new Date(now.getTime() - 10 * 60000).toISOString()).order("starts_at").limit(1),
    supabase.from("leads").select(`id, name, phone, whatsapp, message, interest, created_at, property:properties(title, ${IMG})`).eq("organization_id", org).eq("status", "new").order("created_at").limit(4),
    supabase.from("deal_stages").select("id, name, kind, position").eq("organization_id", org).order("position"),
    supabase.from("deals").select(`id, title, value, closed_at, stage:deal_stages(name, kind), property:properties(id, ${IMG}), commissions(amount, status)`).eq("organization_id", org).order("created_at", { ascending: false }).limit(200),
    supabase.from("rentals_view").select("*").eq("organization_id", org).eq("status", "active").lte("days_to_due", 3).order("next_due").limit(3),
    supabase.from("rentals").select(`id, property:properties(${IMG})`).eq("organization_id", org).eq("status", "active").limit(100),
    supabase.from("property_submissions").select("id, name, neighborhood, created_at, phone, whatsapp").eq("organization_id", org).eq("status", "new").order("created_at").limit(2),
    supabase.from("tasks").select("id, title, due_at").eq("organization_id", org).eq("status", "pending").lte("due_at", to).order("due_at").limit(4),
    supabase.from("leads").select("property_id").eq("organization_id", org).not("property_id", "is", null).neq("status", "spam").gte("created_at", month).limit(1000),
    supabase.from("properties").select(`id, title, slug, neighborhood, ${IMG}`).eq("organization_id", org).eq("status", "published").order("is_featured", { ascending: false }).order("created_at", { ascending: false }).limit(60),
    supabase.from("push_subscriptions").select("id", { count: "exact", head: true }),
  ]);

  const s = sum.data as Summary | null;
  const site = siteR.data;
  const base = site?.is_published ? `/s/${site.slug}` : null;
  const day = (dayR.data ?? []) as unknown as App[];
  const next = ((nextR.data ?? []) as unknown as App[])[0] ?? null;
  const props = (propsR.data ?? []) as unknown as NonNullable<Prop>[];
  const open = (stagesR.data ?? []).filter((x) => x.kind === "open");
  const second = open[1] ? { id: open[1].id as string, name: shortStage(open[1].name as string) } : null;

  /* o dia */
  const items: DayItem[] = day.map((a) => {
    const person = personOf(a);
    return {
      id: a.id, title: a.title, type: a.type, when: `Hoje às ${fmtTime(a.starts_at)}`, person, leadId: a.lead?.id ?? null, contactId: a.contact?.id ?? null,
      starts: a.starts_at, ends: a.ends_at, status: a.status, name: person ? shortName(person) : a.title,
      sub: person ? [appointmentTypes[a.type as AppointmentType]?.split(" ")[0] ?? "Compromisso", a.property?.neighborhood ?? a.property?.title ?? a.location].filter(Boolean).join(", ") : a.location ?? "Sem local",
      image: coverOf(a.property?.images), href: fileOf(a) ?? "/app/agenda",
    };
  });

  /* quem está esperando */
  const imgOfRent = new Map((rentImgs.data ?? []).map((r) => [r.id as string, coverOf((r.property as unknown as { images: unknown } | null)?.images)]));
  const rents = (rentsR.data ?? []) as RentalRow[];
  const rentWait = (r: RentalRow): Wait => ({ kind: "rental", id: r.id, name: r.property_label, late: rentalState(r) === "late", label: rentalLabel(r), amount: formatBRLTile(Number(r.amount)), image: imgOfRent.get(r.id) ?? null, wa: reminderLink(r) });
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  const wait: Wait[] = [
    ...rents.filter((r) => rentalState(r) === "late").map(rentWait),
    ...(leadsR.data ?? []).map((l): Wait => {
      const wa = whatsappDigits(l.whatsapp ?? l.phone), p = l.property as unknown as { title: string; images: unknown } | null;
      return { kind: "lead", id: l.id, name: l.name, text: `${cap(ago(l.created_at as string, now))}${l.message ? `: ${String(l.message).replace(/\s+/g, " ").slice(0, 120)}` : p ? `, ${p.title}` : ""}`, image: coverOf(p?.images), wa: wa ? `https://wa.me/${wa}` : null, first: true };
    }),
    ...(subsR.data ?? []).map((v): Wait => { const wa = whatsappDigits(v.whatsapp ?? v.phone); return { kind: "valuation", id: v.id, name: v.name, text: `Quer vender um imóvel${v.neighborhood ? ` em ${v.neighborhood}` : ""}`, wa: wa ? `https://wa.me/${wa}` : null }; }),
    ...(tasksR.data ?? []).map((t): Wait => { const late = new Date(t.due_at as string) < now, k = dayKey(t.due_at as string); return { kind: "task", id: t.id, name: t.title, late, text: late ? (k === today ? `Era para as ${fmtTime(t.due_at as string)}` : k === dayKey(new Date(now.getTime() - 86400000)) ? "Era para ontem" : `Era para ${fmtDay(t.due_at as string).split(",")[1]?.trim() ?? ""}`) : `Hoje até as ${fmtTime(t.due_at as string)}` }; }),
    ...rents.filter((r) => rentalState(r) !== "late").map(rentWait),
  ];

  /* previsão de comissão */
  const deals = (dealsR.data ?? []).map((d) => ({ value: Number(d.value ?? 0), closed: d.closed_at as string | null, stage: d.stage as unknown as { name: string; kind: string } | null, img: coverOf((d.property as unknown as { images: unknown } | null)?.images), comm: ((d.commissions ?? []) as { amount: number; status: string }[]).filter((c) => c.status === "expected").reduce((n, c) => n + Number(c.amount), 0) }));
  const live = deals.filter((d) => d.stage?.kind === "open");
  const forecast = live.reduce((n, d) => n + d.comm, 0), total = live.reduce((n, d) => n + d.value, 0);
  const won = deals.filter((d) => d.stage?.kind === "won" && d.closed && d.closed >= month);
  const lane = (n: string) => (/proposta|negocia/i.test(n) ? 2 : /visita/i.test(n) ? 1 : 0);
  const flow = [["Contato", live.filter((d) => lane(d.stage!.name) === 0)], ["Visita", live.filter((d) => lane(d.stage!.name) === 1)], ["Proposta", live.filter((d) => lane(d.stage!.name) === 2)], ["Fechado", won]] as [string, typeof deals][];
  const far = flow.reduce((m, [, l], i) => (l.length ? i : m), -1);

  /* mais procurados */
  const hits = new Map<string, number>();
  (wantedR.data ?? []).forEach((l) => hits.set(l.property_id as string, (hits.get(l.property_id as string) ?? 0) + 1));
  const wanted = props.filter((p) => hits.has(p.id)).sort((a, b) => hits.get(b.id)! - hits.get(a.id)!).slice(0, 6);
  const weeks = (((rep.data as { leads_by_week?: Week[] } | null)?.leads_by_week ?? []) as Week[]);
  const bars = Array.from({ length: 8 }, (_, i) => { const k = dayKey(new Date(now.getTime() - (7 - i) * 7 * 86400000)); return weeks.filter((w) => { const d = (new Date(`${k}T12:00:00Z`).getTime() - new Date(`${w.week}T12:00:00Z`).getTime()) / 86400000; return d >= 0 && d < 7; }).reduce((n, w) => n + w.count, 0); });
  const top = Math.max(1, ...bars);

  /* a foto que abre a tela */
  const hero = props.find((p) => coverOf(p.images)) ?? null;
  const star = wanted.find((p) => coverOf(p.images)) ?? hero;
  let win: { image: string | null; k: ReactNode; title: string; text: string; actions: ReactNode[] } | null = null;
  if (next) {
    const k = dayKey(next.starts_at), t = fmtTime(next.starts_at), person = personOf(next), wa = waOf(next), file = fileOf(next), p = next.property;
    const when = k === today ? `às ${t}` : k === tomorrow ? `amanhã às ${t}` : `${fmtDay(next.starts_at).split(",")[0]}, às ${t}`;
    const soon = new Date(next.starts_at).getTime() - now.getTime() <= 12 * 3600000;
    const place = next.location || [p?.street, p?.number, p?.neighborhood, p?.city, p?.state].filter(Boolean).join(", ");
    const online = /^https?:\/\//i.test(next.location ?? "");
    win = {
      image: coverOf(p?.images), k: <><span>{nextLabel[next.type] ?? nextLabel.other}, <Countdown at={next.starts_at} now={iso} far={when} /></span></>,
      title: p?.title ?? next.title, text: [[person, soon ? `às ${t}` : null].filter(Boolean).join(" "), p?.neighborhood ?? (online ? "Online" : next.location)].filter(Boolean).join(", ") || when,
      actions: [
        wa && <a key="wa" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} />Chamar</a>,
        online ? <a key="on" href={next.location!} target="_blank" rel="noopener noreferrer"><OpenIcon size={18} />Entrar</a> : place && next.type !== "call" && <a key="ro" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`} target="_blank" rel="noopener noreferrer"><RouteIcon size={18} />Rota</a>,
        file && <Link key="fi" href={file}><UserIcon size={18} />Ficha</Link>,
        <Link key="ag" href="/app/agenda"><CalendarIcon size={18} />Agenda</Link>,
      ].filter(Boolean).slice(0, 3) as ReactNode[],
    };
  } else if (star) {
    const n = hits.get(star.id) ?? 0, url = base ? `${base}/imovel/${star.slug}` : null;
    win = {
      image: coverOf(star.images), k: <span>{n > 0 ? "Seu imóvel mais procurado" : props.length === 1 ? "Seu primeiro imóvel está pronto" : "Seu imóvel em destaque"}</span>,
      title: star.title, text: n > 0 ? (n === 1 ? "1 pessoa entrou em contato neste mês" : `${n} pessoas entraram em contato neste mês`) : star.neighborhood ?? "Divulgue para receber os primeiros contatos",
      actions: [
        url ? <ShareLink key="sh" url={url} title={star.title}><SendIcon size={18} />Divulgar</ShareLink> : <Link key="pb" href="/app/site"><GlobeIcon size={18} />Publicar site</Link>,
        url && <a key="ve" href={url} target="_blank" rel="noopener noreferrer"><OpenIcon size={18} />Ver</a>,
        <Link key="ed" href={`/app/imoveis/${star.id}`}><PenIcon size={18} />Editar</Link>,
      ].filter(Boolean) as ReactNode[],
    };
  }

  /* primeiros passos: some quando a conta já anda sozinha */
  const pics = ((hero?.images ?? []) as unknown[]).length;
  const steps = [
    { ok: (s?.properties_total ?? 0) > 0, done: "primeiro imóvel", title: "Cadastre seu primeiro imóvel", text: "Com nome, valor e fotos já dá para divulgar", href: "/app/imoveis/novo", Icon: BuildingIcon },
    { ok: Boolean(site?.is_published), done: "site no ar", title: "Coloque seu site no ar", text: "Escolha o modelo e publique", href: "/app/site", Icon: GlobeIcon },
    { ok: (pushR.count ?? 0) > 0, done: "avisos no celular", title: "Ligue os avisos no celular", text: "Lead novo toca na hora", href: "/app/notificacoes", Icon: SmartphoneIcon },
    { ok: pics >= 5, done: "fotos do anúncio", title: hero ? `Mais fotos em ${hero.title}` : "Fotos do anúncio", text: hero ? `Tem ${pics}, o ideal são 8` : "O ideal são 8 por imóvel", href: hero ? `/app/imoveis/${hero.id}` : "/app/imoveis", Icon: CameraIcon },
    { ok: String(site?.about ?? "").trim().length >= 40, done: "sua apresentação", title: "Conte quem você é", text: "O cliente quer saber com quem vai falar", href: "/app/site", Icon: UserIcon },
  ];
  const todo = steps.filter((x) => !x.ok), did = steps.filter((x) => x.ok);
  const setup = todo.length > 0 && (s?.properties_total ?? 0) < 3;
  const names = did.map((d) => d.done), listed = names.length > 1 ? `${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}` : names[0] ?? "";
  const hello = `${greeting(now)}, ${firstName(ws.fullName)}`;

  const waiting = wait.length > 0
    ? <Waiting items={wait.slice(0, 7)} next={second} />
    : <p className="flex items-center gap-2.5 py-2 text-tx2"><CheckIcon size={18} strokeWidth={2.2} className="text-good" />Ninguém esperando. Tudo em dia.</p>;

  return (
    <>
      <header className={`ph ${win ? "hidden lg:block" : ""}`}><div className="ph-row"><h1>{hello}<span className="ml-2.5 hidden text-[0.9375rem] font-medium tracking-normal text-tx2 min-[1180px]:inline">{fmtDay(now)}</span></h1></div>{!win && <p className="text-tx2 lg:hidden">{cap(fmtDay(now))}</p>}</header>
      {win && <h1 className="sr-only lg:hidden">{hello}</h1>}
      {(sum.error || dayR.error) && <p role="alert" className="mb-3 bad">Alguns dados não carregaram. Atualize a página.</p>}

      <div className={win ? "lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-5 xl:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]" : ""}>
        {win && (
          <div className="relative">
            <section className="win" aria-label="Em destaque">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {win.image ? <img src={win.image} alt="" fetchPriority="high" /> : <div className="zone-dark absolute inset-0"><City veil="win" /></div>}
              <div className="win-cap"><p className="win-k">{win.k}</p><h2>{win.title}</h2><p>{win.text}</p></div>
            </section>
            <nav aria-label="Ações rápidas" className={`win-bar ${win.actions.length === 2 ? "two" : ""}`}>{win.actions}</nav>
          </div>
        )}
        <div className="contents">
          {items.length > 0 && <section aria-label="Hoje" className="mt-3 lg:hidden"><DayLine items={items} now={iso} /></section>}
          <section aria-labelledby="esperando" className={win ? "lg:panel lg:flex lg:flex-col lg:px-5 lg:pb-3 lg:pt-[1.125rem]" : "lg:panel lg:px-5 lg:pb-3 lg:pt-[1.125rem]"}>
            <div className="sh lg:!p-0"><h2 id="esperando" className="lg:!text-[1.0625rem]">Esperando você</h2><Link href="/app/leads">Ver leads</Link></div>
            <div className="rows-sm">{waiting}</div>
            {wait.length > 7 && <p className="hint pt-1">E mais {wait.length - 7} em Leads, Aluguéis e Agenda.</p>}
          </section>
        </div>
      </div>

      {setup && (
        <section aria-labelledby="passos" className="lg:mt-5">
          <SecHead id="passos" title={did.length >= 3 ? "Seu escritório está quase pronto" : "Comece por aqui"} />
          <div className="mb-3 flex gap-1.5" role="img" aria-label={`${did.length} de ${steps.length} passos feitos`}>{steps.map((x, i) => <i key={x.done} className={`h-[5px] flex-1 rounded-full ${i < did.length ? "bg-[color:var(--c-goldline)]" : "bg-hair2"}`} />)}</div>
          {listed && <p className="mb-3 flex items-start gap-2 text-tx2"><CheckIcon size={18} strokeWidth={2.2} className="mt-0.5 shrink-0 text-good" />{cap(listed)}</p>}
          <ul className="rows panel px-4">
            {todo.slice(0, 3).map((x) => <li key={x.done} className="row"><span className="thumb flex items-center justify-center text-tx2"><x.Icon size={22} /></span><div className="min-w-0"><h3><Link href={x.href} className="hit">{x.title}</Link></h3><p>{x.text}</p></div><ChevronRightIcon size={18} className="go" /></li>)}
          </ul>
        </section>
      )}

      {items.length > 0 ? (
        <section className="panel mt-5 hidden px-5 pb-3 pt-[1.125rem] lg:block" aria-label="Hoje">
          <div className="sh !p-0"><h2 className="!text-[1.0625rem]">Hoje</h2><Link href="/app/agenda">Abrir agenda</Link></div>
          <DayRuler items={items} now={iso} />
        </section>
      ) : !setup && (
        <section className="mt-8 flex items-center justify-between gap-4 border-t border-hair pt-4 lg:panel lg:mt-5 lg:border-0 lg:px-5 lg:py-4">
          <div><h2 className="text-base font-semibold">Hoje está livre</h2><p className="hint">{next ? `O próximo é ${dayKey(next.starts_at) === tomorrow ? "amanhã" : fmtDay(next.starts_at).split(",")[0]}, às ${fmtTime(next.starts_at)}` : "Nada marcado nos próximos dias"}</p></div>
          <CreateButton seed={{ kind: "visit" }} className="mini shrink-0"><PlusIcon size={17} />Marcar</CreateButton>
        </section>
      )}

      <div className="mt-8 lg:mt-5 lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-5 xl:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]">
        {live.length > 0 || won.length > 0 ? (
          <section className="deep lg:!px-[1.375rem] min-[1360px]:grid min-[1360px]:grid-cols-[14rem_minmax(0,1fr)] min-[1360px]:items-center min-[1360px]:gap-6" aria-label="Previsão de comissão">
            <div>
              <p className="n"><Link href="/app/negociacoes">{formatBRLTile(forecast || total)}</Link></p>
              <p>{forecast ? "de comissão prevista em " : "em "}{forecast ? plural(live.length, "negócio", "negócios") : plural(live.length, "negócio aberto", "negócios abertos")}</p>
              {s && Number(s.sales_total_value) > 0 && <p className="mt-1 text-sm text-[#8B99AB]">{formatBRLTile(Number(s.sales_total_value))} já concluídos</p>}
            </div>
            <ul className="fly min-[1360px]:!mt-1">
              {flow.map(([label, list], i) => (
                <li key={label} className={i < far ? (i === 0 ? "to" : "on") : ""}>
                  {list.length ? <span className="pics">{list.slice(0, 2).map((d, k) => d.img
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img key={k} src={d.img} alt="" className="thumb" /> : <span key={k} className="thumb flex items-center justify-center"><BuildingIcon size={19} /></span>)}</span> : <span className="nil" />}
                  {label}{list.length > 1 && <span className="ml-1 font-semibold text-[#EDF1F7]">{list.length}</span>}
                </li>
              ))}
            </ul>
          </section>
        ) : <span className="hidden" />}
        {(s?.leads_last_30_days ?? 0) > 0 && !setup && (
          <section className="mt-8 lg:panel lg:mt-0 lg:px-5 lg:pb-4 lg:pt-[1.125rem]" aria-labelledby="mes">
            <div className="sh !pt-0 lg:!pb-0"><h2 id="mes" className="lg:!text-[1.0625rem]">{plural(s!.leads_last_30_days, "lead no mês", "leads no mês")}</h2><Link href="/app/relatorios">Relatórios</Link></div>
            <div className="bars mt-1 h-[5.25rem]" role="img" aria-label={`Leads por semana, nas últimas 8: ${bars.join(", ")}`}>{bars.map((v, i) => <span key={i} className="bar" data-now={i === 7 ? "" : undefined}><i style={{ height: `${Math.round((v / top) * 100)}%` }} /></span>)}</div>
          </section>
        )}
      </div>

      {wanted.length > 1 && (
        <section aria-labelledby="procurados">
          <SecHead id="procurados" title="Mais procurados no mês" href="/app/imoveis" link="Ver imóveis" />
          <ul className="car">{wanted.map((p) => { const im = coverOf(p.images), n = hits.get(p.id)!; return (
            <li key={p.id} className="zoom-img"><Link href={`/app/imoveis/${p.id}`} className="block"><span className="thumb">{im
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={im} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-muted"><BuildingIcon size={26} /></span>}</span><h3>{p.title}</h3><p>{plural(n, "contato", "contatos")}</p></Link></li>); })}</ul>
        </section>
      )}
      {!win && !setup && wait.length === 0 && <Empty title="Tudo pronto para começar" text="Quando alguém falar com você pelo site, aparece aqui." />}
    </>
  );
}
