import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PersonAgenda } from "@/components/crm/agenda-view";
import { FileWin } from "@/components/crm/file-win";
import { LeadMore, LeadNext } from "@/components/crm/lead-panel";
import { StageMover } from "@/components/crm/stage-mover";
import { Conversations, type Act } from "@/components/crm/person";
import { CalendarIcon, DealIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { CreateButton } from "@/components/shell/create-button";
import { PageHead } from "@/components/ui/page";
import { APP_SEL, TASK_SEL, toApps, toTasks } from "@/lib/agenda";
import { ago, dayKey, firstName, fmtDateTime, fmtDay, fmtShortDate, fmtTime, isoToLocalInput } from "@/lib/crm";
import { coverOf, IMG } from "@/lib/photos";
import { propertyTypes } from "@/lib/properties";
import { whatsappDigits } from "@/lib/site-shared";
import { createClient } from "@/lib/supabase/server";
import { formatBRLTile } from "@/lib/utils";
import { getWorkspace } from "@/lib/workspace";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ficha do lead" };
const sources: Record<string, string> = { site: "pelo seu site", whatsapp: "pelo WhatsApp", instagram: "pelo Instagram", facebook: "pelo Facebook", indicacao: "por indicação", portal: "por portal imobiliário", placa: "pela placa", manual: "cadastrado por você" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const ws = await getWorkspace();
  const supabase = await createClient();
  const org = ws.organization.id;
  const { data: lead } = await supabase.from("leads").select(`*, property:properties(id, code, title, neighborhood, ${IMG})`).eq("id", id).eq("organization_id", org).maybeSingle();
  if (!lead) notFound();

  const actFilter = lead.contact_id ? `lead_id.eq.${id},contact_id.eq.${lead.contact_id}` : `lead_id.eq.${id}`;
  const [{ data: stages }, { data: acts }, { data: tasks }, { data: apps }, { data: src }] = await Promise.all([
    supabase.from("deal_stages").select("id, name, kind").eq("organization_id", org).order("position"),
    supabase.from("activities").select("id, type, subject, content, occurred_at").eq("organization_id", org).or(actFilter).order("occurred_at", { ascending: false }).limit(100),
    supabase.from("tasks").select(TASK_SEL).eq("organization_id", org).eq("lead_id", id).neq("status", "canceled").order("status", { ascending: false }).order("due_at", { nullsFirst: false }),
    supabase.from("appointments").select(APP_SEL).eq("organization_id", org).eq("lead_id", id).order("starts_at").limit(30),
    supabase.from("lead_sources").select("name").eq("organization_id", org).eq("key", lead.source_key).maybeSingle(),
  ]);

  const now = new Date();
  const prop = lead.property as unknown as { id: string; code: string; title: string; neighborhood: string | null; images: unknown } | null;
  const wa = whatsappDigits(lead.whatsapp ?? lead.phone), tel = (lead.phone ?? lead.whatsapp)?.replace(/[^\d+]/g, "");
  const list = toApps(apps), next = list.find((a) => a.status === "scheduled" && new Date(a.starts) > now);
  const k = next ? dayKey(next.starts) : "", kind: Record<string, string> = { visit: "Visita", meeting: "Reunião", call: "Ligação", signing: "Assinatura", other: "Compromisso" };
  const day = !next ? "" : k === dayKey(now) ? "hoje" : k === dayKey(new Date(now.getTime() + 86400000)) ? "amanhã" : fmtDay(next.starts).split(",")[0];
  const b = (t: ReactNode) => <strong className="font-semibold text-tx">{t}</strong>;
  const verb: Record<string, string> = { buy: "comprar", rent: "alugar", sell_my_property: "vender o imóvel dele" };
  const type = lead.property_type_wanted ? (propertyTypes[lead.property_type_wanted as string] ?? String(lead.property_type_wanted)).toLowerCase() : null;
  const place = [lead.desired_neighborhood, lead.desired_city].filter(Boolean).join(", ");
  const min = lead.min_price ? formatBRLTile(Number(lead.min_price)) : null, max = lead.max_price ? formatBRLTile(Number(lead.max_price)) : null;
  const seed = { person: { id: lead.id as string, name: lead.name as string, from: "lead" as const }, propertyId: prop?.id };

  return (
    <>
      <PageHead back={{ href: "/app/leads", label: "Leads" }} title={lead.name} note={`Chegou ${ago(lead.created_at as string, now)}${src?.name ? `, ${sources[lead.source_key as string] ?? `por ${src.name}`}` : ""}`} />
      <div className="lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div>
          <FileWin image={next?.property?.image ?? coverOf(prop?.images)} title={next ? `${kind[next.type] ?? "Compromisso"} ${day} às ${fmtTime(next.starts)}` : prop ? prop.title : "Ainda sem imóvel escolhido"} text={next ? next.property?.title ?? next.title : prop ? [prop.neighborhood, prop.code].filter(Boolean).join(", ") : `Descubra o que ${firstName(lead.name)} procura`}>
            {wa ? <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} />Chamar</a> : lead.email ? <a href={`mailto:${lead.email}`}><MailIcon size={18} />E-mail</a> : null}
            {tel && <a href={`tel:${tel}`}><PhoneIcon size={18} />Ligar</a>}
            <CreateButton seed={{ ...seed, kind: "visit" }}><CalendarIcon size={18} />Marcar</CreateButton>
          </FileWin>
          {(lead.message || type || place || min || max || lead.requested_visit_at) && (
            <section aria-labelledby="pediu"><div className="sh"><h2 id="pediu">O que {firstName(lead.name)} pediu</h2></div>
              {(type || place || min || max) && <p className="text-[1.0625rem] leading-7 text-tx2">Quer {b(`${verb[lead.interest as string] ?? "ver"}${type ? ` ${type}` : ""}`)}{place && <> em {b(place)}</>}{min && max ? <>, de {b(min)} até {b(max)}</> : max ? <>, até {b(max)}</> : min ? <>, a partir de {b(min)}</> : null}.</p>}
              {lead.requested_visit_at && <p className="text-tx2">Pediu visita para {b(fmtDateTime(lead.requested_visit_at as string))}.</p>}
              {lead.message && <p className="mt-2 whitespace-pre-line rounded-2xl rounded-tl-md bg-card px-4 py-3 shadow-[inset_0_0_0_1px_var(--c-line)]">{lead.message}</p>}
            </section>
          )}
          <section aria-labelledby="conversas" className="hidden lg:block"><div className="sh"><h2 id="conversas">Conversas</h2></div><Conversations items={(acts ?? []) as Act[]} leadId={lead.id} name={firstName(lead.name)} /></section>
        </div>
        <div>
          <section aria-labelledby="etapa" className="panel mt-5 px-4 pb-4 pt-3.5 lg:mt-0"><h2 id="etapa" className="hint !font-semibold !tracking-normal">Etapa</h2><StageMover key={String(lead.stage_id)} what="lead" id={lead.id} stages={(stages ?? []) as { id: string; name: string; kind: string }[]} stageId={(lead.stage_id as string | null) ?? ""} lostReason={lead.lost_reason as string | null} /></section>
          <section aria-labelledby="passo"><div className="sh"><h2 id="passo">Próximo passo</h2></div><LeadNext id={lead.id} nextAction={lead.next_action ?? ""} nextAt={isoToLocalInput(lead.next_action_at as string | null)} notes={lead.notes ?? ""} /></section>
          <section aria-labelledby="marcado"><div className="sh"><h2 id="marcado">Visitas e tarefas</h2></div><PersonAgenda apps={list} tasks={toTasks(tasks)} now={now.toISOString()} seed={seed} /></section>
          <section aria-labelledby="conversas-c" className="lg:hidden"><div className="sh"><h2 id="conversas-c">Conversas</h2></div><Conversations items={(acts ?? []) as Act[]} leadId={lead.id} name={firstName(lead.name)} /></section>
          <section aria-labelledby="dados"><div className="sh"><h2 id="dados">Dados</h2></div>
            <dl className="dl">
              {(lead.phone || lead.whatsapp) && <><dt>Telefone</dt><dd className="num">{lead.phone ?? lead.whatsapp}</dd></>}
              {lead.email && <><dt>E-mail</dt><dd><a href={`mailto:${lead.email}`} className="underline decoration-[color:var(--c-line2)] underline-offset-4">{lead.email}</a></dd></>}
              {prop && <><dt>Imóvel</dt><dd><Link className="underline decoration-[color:var(--c-line2)] underline-offset-4" href={`/app/imoveis/${prop.id}`}>{prop.title}</Link></dd></>}
              {lead.contact_id && <><dt>Contato</dt><dd><Link className="underline decoration-[color:var(--c-line2)] underline-offset-4" href={`/app/contatos/${lead.contact_id}`}>Abrir ficha</Link></dd></>}
              {lead.consent_accepted && lead.consent_at && <><dt>Aceitou contato</dt><dd>{fmtShortDate(lead.consent_at as string)}</dd></>}
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href={`/app/negociacoes/novo?lead=${lead.id}${lead.contact_id ? `&contato=${lead.contact_id}` : ""}${prop ? `&imovel=${prop.id}` : ""}`} className="mini !min-h-11"><DealIcon size={17} />Abrir negociação</Link>
              <LeadMore id={lead.id} name={lead.name} contactId={lead.contact_id as string | null} />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
