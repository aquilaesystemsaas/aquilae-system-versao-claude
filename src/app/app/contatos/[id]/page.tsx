import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PersonAgenda } from "@/components/crm/agenda-view";
import { ContactForm } from "@/components/crm/contact-form";
import { DeleteContactButton } from "@/components/crm/delete-contact-button";
import { FileWin } from "@/components/crm/file-win";
import { InterestControl } from "@/components/crm/interest-control";
import { Conversations, type Act } from "@/components/crm/person";
import { SearchProfileForm } from "@/components/crm/search-profile-form";
import { BuildingIcon, CalendarIcon, ChevronRightIcon, DealIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { CreateButton } from "@/components/shell/create-button";
import { EditSheet } from "@/components/ui/edit-sheet";
import { PageHead } from "@/components/ui/page";
import { APP_SEL, TASK_SEL, toApps, toTasks } from "@/lib/agenda";
import { ago, contactKinds, dayKey, firstName, fmtDay, fmtShortDate, fmtTime, shortStage, type ContactKind, type InterestLevel } from "@/lib/crm";
import { findMatches, hasProfile, profileFromContact } from "@/lib/matching";
import { coverOf, IMG } from "@/lib/photos";
import { propertyTypes } from "@/lib/properties";
import { whatsappDigits } from "@/lib/site-shared";
import { createClient } from "@/lib/supabase/server";
import { formatBRLTile } from "@/lib/utils";
import { getWorkspace } from "@/lib/workspace";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ficha do contato" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const and = (l: string[], w = "ou") => (l.length > 1 ? `${l.slice(0, -1).join(", ")} ${w} ${l[l.length - 1]}` : l[0] ?? "");

export default async function ContactPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const ws = await getWorkspace();
  const supabase = await createClient();
  const org = ws.organization.id;
  const { data: c } = await supabase.from("contacts").select("*").eq("id", id).eq("organization_id", org).maybeSingle();
  if (!c) notFound();

  const p = profileFromContact(c as Record<string, unknown>), known = hasProfile(p);
  const [{ data: acts }, { data: leads }, { data: tasks }, { data: apps }, matches, { data: interests }, { data: deals }] = await Promise.all([
    supabase.from("activities").select("id, type, subject, content, occurred_at").eq("organization_id", org).eq("contact_id", id).order("occurred_at", { ascending: false }).limit(100),
    supabase.from("leads").select(`id, name, created_at, stage:deal_stages(name), property:properties(title, ${IMG})`).eq("organization_id", org).eq("contact_id", id).order("created_at", { ascending: false }),
    supabase.from("tasks").select(TASK_SEL).eq("organization_id", org).eq("contact_id", id).neq("status", "canceled").order("status", { ascending: false }).order("due_at", { nullsFirst: false }),
    supabase.from("appointments").select(APP_SEL).eq("organization_id", org).eq("contact_id", id).order("starts_at").limit(30),
    known ? findMatches(supabase, org, p) : Promise.resolve([]),
    supabase.from("property_interests").select(`property_id, level, property:properties(id, title, neighborhood, sale_price, rent_price, ${IMG})`).eq("organization_id", org).eq("contact_id", id),
    supabase.from("deals").select(`id, title, value, stage:deal_stages(name), property:properties(${IMG})`).eq("organization_id", org).eq("contact_id", id).order("created_at", { ascending: false }).limit(10),
  ]);

  const levelOf = new Map((interests ?? []).map((i) => [i.property_id as string, i.level as InterestLevel]));
  type Saved = { id: string; title: string; neighborhood: string | null; sale_price: number | null; rent_price: number | null; images: unknown };
  const cards = [
    ...matches.map((m) => ({ id: m.id, title: m.title, hood: m.neighborhood, price: p.purpose === "rent" ? m.rent_price : m.sale_price ?? m.rent_price, image: coverOf(m.property_images) })),
    ...(interests ?? []).filter((i) => !matches.some((m) => m.id === i.property_id)).map((i) => i.property as unknown as Saved | null).filter((x): x is Saved => Boolean(x)).map((x) => ({ id: x.id, title: x.title, hood: x.neighborhood, price: x.sale_price ?? x.rent_price, image: coverOf(x.images) })),
  ];
  const now = new Date(), name = firstName(c.full_name);
  const wa = whatsappDigits(c.whatsapp ?? c.phone), tel = (c.phone ?? c.whatsapp)?.replace(/[^\d+]/g, "");
  const list = toApps(apps), next = list.find((a) => a.status === "scheduled" && new Date(a.starts) > now);
  const kind: Record<string, string> = { visit: "Visita", meeting: "Reunião", call: "Ligação", signing: "Assinatura", other: "Compromisso" };
  const k = next ? dayKey(next.starts) : "", day = !next ? "" : k === dayKey(now) ? "hoje" : k === dayKey(new Date(now.getTime() + 86400000)) ? "amanhã" : fmtDay(next.starts).split(",")[0];
  const best = cards.find((x) => x.image) ?? null;
  const b = (t: ReactNode) => <strong className="font-semibold text-tx">{t}</strong>;
  const min = p.min != null ? formatBRLTile(p.min) : null, max = p.max != null ? formatBRLTile(p.max) : null;
  const types = and(p.types.map((t) => (propertyTypes[t] ?? t).split(" / ")[0].toLowerCase()));
  const seed = { person: { id: c.id as string, name: c.full_name as string, from: "contact" as const } };
  const tags = (c.tags as string[] | null) ?? [];
  const month = new Intl.DateTimeFormat("pt-BR", { month: "long", year: new Date(c.created_at as string).getFullYear() === now.getFullYear() ? undefined : "numeric", timeZone: "America/Sao_Paulo" }).format(new Date(c.created_at as string));
  const ask = "text-sm font-semibold text-tx2 hover:text-tx";

  return (
    <>
      <PageHead back={{ href: "/app/contatos", label: "Contatos" }} title={c.full_name} note={`${contactKinds[c.kind as ContactKind] ?? "Contato"} desde ${month}${c.city ? `, ${c.city}` : ""}`}
        actions={<EditSheet label={`Editar ${c.full_name}`} title="Dados do contato" trigger="Editar" className="btn btn-sm btn-line">
          <ContactForm v={{ id: c.id, full_name: c.full_name, kind: c.kind, phone: c.phone ?? "", whatsapp: c.whatsapp ?? "", email: c.email ?? "", birth_date: c.birth_date ?? "", city: c.city ?? "", state: c.state ?? "", tags: tags.join(", "), notes: c.notes ?? "" }} />
        </EditSheet>} />
      <div className="lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div className="min-w-0">
          <FileWin image={next?.property?.image ?? best?.image ?? null} title={next ? `${kind[next.type] ?? "Compromisso"} ${day} às ${fmtTime(next.starts)}` : best && known ? (matches.length === 1 ? "1 imóvel combina" : matches.length ? `${matches.length} imóveis combinam` : best.title) : `Descubra o que ${name} procura`} text={next ? next.property?.title ?? next.title : best && known && matches.length ? `${best.title}${best.hood ? `, ${best.hood}` : ""}` : "Anote o perfil para ver o que combina"}>
            {wa ? <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} />Chamar</a> : c.email ? <a href={`mailto:${c.email}`}><MailIcon size={18} />E-mail</a> : null}
            {tel && <a href={`tel:${tel}`}><PhoneIcon size={18} />Ligar</a>}
            <CreateButton seed={{ ...seed, kind: "visit" }}><CalendarIcon size={18} />Marcar</CreateButton>
          </FileWin>

          <section aria-labelledby="procura">
            <div className="sh"><h2 id="procura">O que {name} procura</h2>{known && <EditSheet label="Mudar o que procura" title={`O que ${name} procura`} text="Preencha só o que foi dito. O resto fica em aberto." trigger="Mudar" className={ask}><SearchProfileForm contactId={c.id} p={p} /></EditSheet>}</div>
            {known ? (
              <p className="text-[1.0625rem] leading-7 text-tx2">Quer {b(`${p.purpose === "rent" ? "alugar" : p.purpose === "sale" ? "comprar" : "comprar ou alugar"}${types ? ` ${types}` : ""}`)}{(p.neighborhoods.length > 0 || p.city) && <> em {b(and([...p.neighborhoods, ...(p.neighborhoods.length ? [] : [p.city])]))}</>}{min && max ? <>, de {b(min)} até {b(max)}</> : max ? <>, até {b(max)}</> : min ? <>, a partir de {b(min)}</> : null}{p.bedrooms ? <>, com {b(`${p.bedrooms} ${p.bedrooms === 1 ? "quarto" : "quartos"}`)} ou mais</> : null}{p.parking ? <> e {b(`${p.parking} ${p.parking === 1 ? "vaga" : "vagas"}`)}</> : null}.</p>
            ) : (
              <div className="flex items-center justify-between gap-4"><p className="text-tx2">Anote o perfil e a Aquilae mostra seus imóveis que combinam.</p><EditSheet label="Anotar o que procura" title={`O que ${name} procura`} text="Preencha só o que foi dito. O resto fica em aberto." trigger="Anotar" className="mini shrink-0"><SearchProfileForm contactId={c.id} p={p} /></EditSheet></div>
            )}
            {known && matches.length === 0 && <p className="mt-2 text-tx2">Nenhum imóvel publicado combina. Tente ampliar o valor ou os bairros.</p>}
            {cards.length > 0 && (
              <ul className="car mt-4">
                {cards.map((m) => (
                  <li key={m.id}>
                    <Link href={`/app/imoveis/${m.id}`} className="zoom-img block"><span className="thumb">{m.image
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={m.image} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-muted"><BuildingIcon size={26} /></span>}</span><h3>{m.title}</h3><p className="num">{m.price != null ? formatBRLTile(Number(m.price)) : "Sob consulta"}</p></Link>
                    <InterestControl contactId={c.id} propertyId={m.id} level={levelOf.get(m.id) ?? null} title={m.title} />
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="conversas"><div className="sh"><h2 id="conversas">Conversas</h2></div><Conversations items={(acts ?? []) as Act[]} contactId={c.id} name={name} /></section>
        </div>

        <div className="min-w-0 lg:-mt-8">
          <section aria-labelledby="marcado"><div className="sh"><h2 id="marcado">Visitas e tarefas</h2></div><PersonAgenda apps={list} tasks={toTasks(tasks)} now={now.toISOString()} seed={seed} /></section>
          <section aria-labelledby="negocios"><div className="sh"><h2 id="negocios">Negócios</h2></div>
            {((deals ?? []).length > 0 || (leads ?? []).length > 0) && (
              <ul className="rows mb-3">
                {(deals ?? []).map((d) => { const im = coverOf((d.property as unknown as { images: unknown } | null)?.images); return <li key={d.id} className="row">{im
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={im} alt="" className="thumb" /> : <span className="thumb flex items-center justify-center text-muted"><DealIcon size={22} /></span>}<div className="min-w-0"><h3><Link href={`/app/negociacoes/${d.id}`} className="hit">{d.title}</Link></h3><p className="num">{[shortStage((d.stage as unknown as { name: string } | null)?.name ?? "Negociação"), d.value ? formatBRLTile(Number(d.value)) : null].filter(Boolean).join(", ")}</p></div><ChevronRightIcon size={18} className="go" /></li>; })}
                {(leads ?? []).map((l) => { const pr = l.property as unknown as { title: string; images: unknown } | null, im = coverOf(pr?.images); return <li key={l.id} className="row">{im
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={im} alt="" className="thumb" /> : <span className="thumb flex items-center justify-center text-muted"><BuildingIcon size={22} /></span>}<div className="min-w-0"><h3><Link href={`/app/leads/${l.id}`} className="hit">{pr?.title ?? "Atendimento"}</Link></h3><p>Lead de {ago(l.created_at as string, now).replace(/^há /, "")}{/ontem|agora/.test(ago(l.created_at as string, now)) ? "" : " atrás"}, {shortStage((l.stage as unknown as { name: string } | null)?.name ?? "Novo")}</p></div><ChevronRightIcon size={18} className="go" /></li>; })}
              </ul>
            )}
            <Link href={`/app/negociacoes/novo?contato=${c.id}`} className="btn btn-sm btn-line"><DealIcon size={18} />Abrir negociação</Link>
          </section>
          <section aria-labelledby="dados"><div className="sh"><h2 id="dados">Dados</h2></div>
            <dl className="dl">
              {(c.phone || c.whatsapp) && <><dt>Telefone</dt><dd className="num">{[c.phone, c.whatsapp !== c.phone ? c.whatsapp : null].filter(Boolean).join(", ")}</dd></>}
              {c.email && <><dt>E-mail</dt><dd><a href={`mailto:${c.email}`} className="underline decoration-[color:var(--c-line2)] underline-offset-4">{c.email}</a></dd></>}
              {c.birth_date && <><dt>Nascimento</dt><dd>{fmtShortDate(`${c.birth_date}T12:00:00Z`)}</dd></>}
              {(c.city || c.state) && <><dt>Cidade</dt><dd>{[c.city, c.state].filter(Boolean).join(", ")}</dd></>}
              {tags.length > 0 && <><dt>Etiquetas</dt><dd>{tags.join(", ")}</dd></>}
            </dl>
            {c.notes && <p className="mt-4 whitespace-pre-line rounded-2xl bg-soft px-4 py-3">{c.notes}</p>}
            <div className="mt-5"><DeleteContactButton id={c.id} name={c.full_name} /></div>
          </section>
        </div>
      </div>
    </>
  );
}
