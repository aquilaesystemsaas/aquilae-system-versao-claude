import { Tag } from "@/components/tag";
import { Avatar } from "@/components/avatar";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { whatsappDigits } from "@/lib/site-shared";
import { ActivityTimeline } from "@/components/crm/activity-timeline";
import { ActivityForm } from "@/components/crm/activity-form";
import { AppointmentForm, TaskForm } from "@/components/crm/schedule-forms";
import { AppointmentItem, TaskItem, type AppointmentView, type TaskView } from "@/components/crm/agenda-items";
import { ContactForm } from "@/components/crm/contact-form";
import { DeleteContactButton } from "@/components/crm/delete-contact-button";
import { SearchProfileForm } from "@/components/crm/search-profile-form";
import { InterestControl } from "@/components/crm/interest-control";
import { contactKinds, fmtDateTime, contactTones, type ContactKind, type InterestLevel } from "@/lib/crm";
import { findMatches, hasProfile, profileFromContact } from "@/lib/matching";
import { imageUrl, propertyTypes } from "@/lib/properties";
import { formatBRL } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ficha do contato" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ContactPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { data: c } = await supabase.from("contacts").select("*").eq("id", id).eq("organization_id", ws.organization.id).maybeSingle();
  if (!c) notFound();

  const profile = profileFromContact(c as Record<string, unknown>);
  const [{ data: acts }, { data: leads }, { data: tasks }, { data: apps }, matches, { data: interests }] = await Promise.all([
    supabase.from("activities").select("id, type, subject, content, occurred_at").eq("organization_id", ws.organization.id).eq("contact_id", id).order("occurred_at", { ascending: false }).limit(100),
    supabase.from("leads").select("id, name, status, created_at, property:properties(code, title)").eq("organization_id", ws.organization.id).eq("contact_id", id).order("created_at", { ascending: false }),
    supabase.from("tasks").select("id, title, description, due_at, priority, status").eq("organization_id", ws.organization.id).eq("contact_id", id).neq("status", "canceled").order("status", { ascending: false }).order("due_at", { nullsFirst: false }),
    supabase.from("appointments").select("id, title, type, starts_at, location, notes, status").eq("organization_id", ws.organization.id).eq("contact_id", id).order("starts_at", { ascending: false }).limit(20),
    hasProfile(profile) ? findMatches(supabase, ws.organization.id, profile) : Promise.resolve([]),
    supabase.from("property_interests").select("property_id, level").eq("organization_id", ws.organization.id).eq("contact_id", id),
  ]);
  const levelOf = new Map((interests ?? []).map((i) => [i.property_id as string, i.level as InterestLevel]));

  const extraIds = Array.from(levelOf.keys()).filter((pid) => !matches.some((m) => m.id === pid));
  const { data: saved } = extraIds.length
    ? await supabase.from("properties").select("id, code, title, city, neighborhood").eq("organization_id", ws.organization.id).in("id", extraIds)
    : { data: [] as { id: string; code: string; title: string; city: string | null; neighborhood: string | null }[] };
  const wa = whatsappDigits(c.whatsapp ?? c.phone);
  const tel = (c.phone ?? c.whatsapp)?.replace(/[^\d+]/g, "");
  const now = Date.now();
  const taskViews: TaskView[] = (tasks ?? []).map((t) => ({
    id: t.id, title: t.title, description: t.description, dueLabel: t.due_at ? fmtDateTime(t.due_at as string) : null,
    overdue: Boolean(t.due_at && new Date(t.due_at as string).getTime() < now), priority: t.priority as TaskView["priority"], done: t.status === "done",
  }));
  const appViews: AppointmentView[] = (apps ?? []).map((a) => ({
    id: a.id, title: a.title, type: a.type as AppointmentView["type"], timeLabel: fmtDateTime(a.starts_at as string), location: a.location, notes: a.notes, status: a.status as AppointmentView["status"],
  }));

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <Link href="/app/contatos" className="text-sm text-muted underline">← Voltar aos contatos</Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-4">
          <Avatar name={c.full_name} size={56} />
          <div className="min-w-0">
            <h1 className="break-words font-display text-2xl sm:text-3xl md:text-4xl">{c.full_name}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted"><Tag tone={contactTones[c.kind as ContactKind]}>{contactKinds[c.kind as ContactKind] ?? c.kind}</Tag> cadastrado em {fmtDateTime(c.created_at as string)}</p>
          </div>
          </div>
          <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:gap-3">
            {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="btn btn-gold !px-3 !py-2.5 sm:!px-6">WhatsApp<span className="sr-only"> (nova aba)</span></a>}
            {tel && <a href={`tel:${tel}`} className="btn btn-ghost-dark !px-3 !py-2.5 sm:!px-6">Ligar</a>}
            {c.email && <a href={`mailto:${c.email}`} className="btn btn-ghost-dark !px-3 !py-2.5 sm:!px-6">E-mail</a>}
            <Link href={`/app/negociacoes/novo?contato=${c.id}`} className="btn btn-ghost-dark !px-3 !py-2.5 sm:!px-6">Abrir negociação</Link>
          </div>
        </div>
      </div>

      {(leads ?? []).length > 0 && (
        <section aria-labelledby="leads" className="panel p-4 sm:p-6">
          <h2 id="leads" className="font-display text-xl">Atendimentos (leads)</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {(leads ?? []).map((l) => {
              const p = l.property as unknown as { code: string; title: string } | null;
              return <li key={l.id}><Link className="font-medium underline" href={`/app/leads/${l.id}`}>{l.name}</Link><span className="text-muted"> · {fmtDateTime(l.created_at as string)}{p ? ` · ${p.code} ${p.title}` : ""}</span></li>;
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="busca" className="panel p-4 sm:p-6">
        <h2 id="busca" className="font-display text-xl">O que ele procura</h2>
        <p className="mb-4 mt-1 text-sm text-muted">Preencha só o que o cliente disse. O sistema mostra, entre os seus imóveis publicados, os que combinam.</p>
        <SearchProfileForm contactId={c.id} p={profile} />
      </section>

      {hasProfile(profile) && (
        <section aria-labelledby="comp" className="panel p-4 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="comp" className="font-display text-xl">Imóveis compatíveis <span className="font-sans text-base text-muted">({matches.length})</span></h2>
            <Link href={`/app/negociacoes/novo?contato=${c.id}`} className="min-h-11 py-2.5 text-sm font-semibold underline">Abrir negociação</Link>
          </div>
          {matches.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-line p-5 text-center text-sm text-muted">Nenhum imóvel publicado combina com esse perfil. Tente ampliar o valor, os bairros ou o tipo.</p>
          ) : (
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {matches.map((m) => {
                const imgs = [...(m.property_images ?? [])].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.position - b.position);
                const price = profile.purpose === "rent" ? m.rent_price : m.sale_price ?? m.rent_price;
                return (
                  <li key={m.id} className="overflow-hidden rounded-xl border border-line">
                    <div className="aspect-[16/9] bg-slate-100">
                      {imgs[0] && /* eslint-disable-next-line @next/next/no-img-element */ <img src={imageUrl(imgs[0].storage_path)} alt="" loading="lazy" className="h-full w-full object-cover" />}
                    </div>
                    <div className="p-3">
                      <p className="text-xs text-muted">{m.code} · {propertyTypes[m.property_type] ?? m.property_type}</p>
                      <p className="font-semibold leading-snug"><Link href={`/app/imoveis/${m.id}`} className="hover:underline">{m.title}</Link></p>
                      <p className="text-sm text-muted">{[m.neighborhood, m.city].filter(Boolean).join(", ")}</p>
                      <p className="mt-1 font-display text-lg">{price != null ? formatBRL(Number(price)) : "Sob consulta"}</p>
                      <p className="text-xs text-muted">{[m.bedrooms != null ? `${m.bedrooms} quartos` : null, m.parking_spaces != null ? `${m.parking_spaces} vagas` : null, m.total_area != null ? `${m.total_area} m²` : null].filter(Boolean).join(" · ")}</p>
                      <InterestControl contactId={c.id} propertyId={m.id} level={levelOf.get(m.id) ?? null} title={m.title} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {(saved ?? []).length > 0 && (
        <section aria-labelledby="marc" className="panel p-4 sm:p-6">
          <h2 id="marc" className="font-display text-xl">Outros imóveis marcados</h2>
          <ul className="mt-3 space-y-2">
            {(saved ?? []).map((m) => (
              <li key={m.id} className="rounded-xl border border-line p-3">
                <p className="text-sm"><Link href={`/app/imoveis/${m.id}`} className="font-semibold underline">{m.code} — {m.title}</Link><span className="text-muted"> · {[m.neighborhood, m.city].filter(Boolean).join(", ")}</span></p>
                <InterestControl contactId={c.id} propertyId={m.id} level={levelOf.get(m.id) ?? null} title={m.title} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="agenda" className="panel p-4 sm:p-6">
        <h2 id="agenda" className="font-display text-xl">Visitas e tarefas</h2>
        {(appViews.length > 0 || taskViews.length > 0) && (
          <ul className="mt-4 space-y-2">
            {appViews.map((a) => <AppointmentItem key={a.id} a={a} />)}
            {taskViews.map((t) => <TaskItem key={t.id} t={t} />)}
          </ul>
        )}
        <details className="mt-4 rounded-xl border border-line px-4 py-1.5">
          <summary className="add">Agendar visita ou reunião</summary>
          <div className="pb-3 pt-3"><AppointmentForm contactId={c.id} /></div>
        </details>
        <details className="mt-3 rounded-xl border border-line px-4 py-1.5">
          <summary className="add">Criar tarefa</summary>
          <div className="pb-3 pt-3"><TaskForm contactId={c.id} /></div>
        </details>
      </section>

      <section aria-labelledby="hist" className="panel p-4 sm:p-6">
        <h2 id="hist" className="font-display text-xl">Histórico</h2>
        <div className="mt-4"><ActivityForm contactId={c.id} /></div>
        <div className="mt-6 border-t border-line pt-5"><ActivityTimeline items={(acts ?? []) as never} /></div>
      </section>

      <section aria-labelledby="dados" className="panel p-4 sm:p-6">
        <h2 id="dados" className="mb-4 font-display text-xl">Dados do contato</h2>
        <ContactForm v={{
          id: c.id, full_name: c.full_name, kind: c.kind, phone: c.phone ?? "", whatsapp: c.whatsapp ?? "", email: c.email ?? "", birth_date: c.birth_date ?? "",
          city: c.city ?? "", state: c.state ?? "", tags: ((c.tags as string[]) ?? []).join(", "), notes: c.notes ?? "",
        }} />
        <div className="mt-6 border-t border-line pt-3"><DeleteContactButton id={c.id} name={c.full_name} /></div>
      </section>
    </div>
  );
}
