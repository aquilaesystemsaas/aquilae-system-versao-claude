import { Tag } from "@/components/tag";
import { Avatar } from "@/components/avatar";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { whatsappDigits } from "@/lib/site-shared";
import { formatBRL } from "@/lib/utils";
import { propertyTypes } from "@/lib/properties";
import { ActivityTimeline } from "@/components/crm/activity-timeline";
import { ActivityForm } from "@/components/crm/activity-form";
import { AppointmentForm, TaskForm } from "@/components/crm/schedule-forms";
import { AppointmentItem, TaskItem, type AppointmentView, type TaskView } from "@/components/crm/agenda-items";
import { LeadControls } from "@/components/crm/lead-controls";
import { fmtDateTime, fmtShortDate, interests, isoToLocalInput, leadStatuses } from "@/lib/crm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ficha do lead" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { data: lead } = await supabase.from("leads").select("*, property:properties(id, code, title)").eq("id", id).eq("organization_id", ws.organization.id).maybeSingle();
  if (!lead) notFound();

  const actFilter = lead.contact_id ? `lead_id.eq.${id},contact_id.eq.${lead.contact_id}` : `lead_id.eq.${id}`;
  const [{ data: stages }, { data: acts }, { data: tasks }, { data: apps }, { data: src }] = await Promise.all([
    supabase.from("deal_stages").select("id, name, kind").eq("organization_id", ws.organization.id).order("position"),
    supabase.from("activities").select("id, type, subject, content, occurred_at").eq("organization_id", ws.organization.id).or(actFilter).order("occurred_at", { ascending: false }).limit(100),
    supabase.from("tasks").select("id, title, description, due_at, priority, status").eq("organization_id", ws.organization.id).eq("lead_id", id).neq("status", "canceled").order("status", { ascending: false }).order("due_at", { nullsFirst: false }),
    supabase.from("appointments").select("id, title, type, starts_at, ends_at, location, notes, status").eq("organization_id", ws.organization.id).eq("lead_id", id).order("starts_at", { ascending: false }).limit(20),
    supabase.from("lead_sources").select("name").eq("organization_id", ws.organization.id).eq("key", lead.source_key).maybeSingle(),
  ]);

  const prop = lead.property as unknown as { id: string; code: string; title: string } | null;
  const wa = whatsappDigits(lead.whatsapp ?? lead.phone);
  const tel = (lead.phone ?? lead.whatsapp)?.replace(/[^\d+]/g, "");
  const now = Date.now();
  const taskViews: TaskView[] = (tasks ?? []).map((t) => ({
    id: t.id, title: t.title, description: t.description, dueLabel: t.due_at ? fmtDateTime(t.due_at as string) : null,
    overdue: Boolean(t.due_at && new Date(t.due_at as string).getTime() < now), priority: t.priority as TaskView["priority"], done: t.status === "done",
  }));
  const appViews: AppointmentView[] = (apps ?? []).map((a) => ({
    id: a.id, title: a.title, type: a.type as AppointmentView["type"], timeLabel: fmtDateTime(a.starts_at as string), location: a.location, notes: a.notes, status: a.status as AppointmentView["status"],
  }));
  const wanted = [
    lead.interest ? (interests as Record<string, string>)[lead.interest as string] : null,
    lead.property_type_wanted ? propertyTypes[lead.property_type_wanted as string] ?? lead.property_type_wanted : null,
    [lead.desired_neighborhood, lead.desired_city].filter(Boolean).join(", ") || null,
    lead.min_price || lead.max_price ? `${lead.min_price ? formatBRL(Number(lead.min_price)) : "—"} a ${lead.max_price ? formatBRL(Number(lead.max_price)) : "—"}` : null,
  ].filter(Boolean) as string[];

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <Link href="/app/leads" className="text-sm text-muted underline">← Voltar ao funil</Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-4">
          <Avatar name={lead.name} size={56} />
          <div className="min-w-0">
            <h1 className="break-words font-display text-2xl sm:text-3xl md:text-4xl">{lead.name}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
              <Tag tone={leadStatuses[lead.status as string]?.tone}>{leadStatuses[lead.status as string]?.label ?? lead.status}</Tag> chegou em {fmtDateTime(lead.created_at as string)}{src?.name ? ` · origem: ${src.name}` : ""}
            </p>
          </div>
          </div>
          <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:gap-3">
            {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="btn btn-gold !px-3 !py-2.5 sm:!px-6">WhatsApp<span className="sr-only"> (nova aba)</span></a>}
            {tel && <a href={`tel:${tel}`} className="btn btn-ghost-dark !px-3 !py-2.5 sm:!px-6">Ligar</a>}
            {lead.email && <a href={`mailto:${lead.email}`} className="btn btn-ghost-dark !px-3 !py-2.5 sm:!px-6">E-mail</a>}
            <Link href={`/app/negociacoes/novo?lead=${lead.id}${lead.contact_id ? `&contato=${lead.contact_id}` : ""}${prop ? `&imovel=${prop.id}` : ""}`} className="btn btn-ghost-dark !px-3 !py-2.5 sm:!px-6">Abrir negociação</Link>
          </div>
        </div>
      </div>

      <section aria-labelledby="dados" className="panel p-4 sm:p-6">
        <h2 id="dados" className="font-display text-xl">Dados</h2>
        <dl className="mt-3 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
          <div><dt className="text-muted">Contato</dt><dd className="font-medium">{[lead.phone ?? lead.whatsapp, lead.email].filter(Boolean).join(" · ") || "—"}</dd></div>
          {wanted.length > 0 && <div><dt className="text-muted">Procura</dt><dd className="font-medium">{wanted.join(" · ")}</dd></div>}
          {prop && <div><dt className="text-muted">Imóvel de interesse</dt><dd className="font-medium"><Link className="underline" href={`/app/imoveis/${prop.id}`}>{prop.code} — {prop.title}</Link></dd></div>}
          {lead.requested_visit_at && <div><dt className="text-muted">Pediu visita para</dt><dd className="font-medium">{fmtDateTime(lead.requested_visit_at as string)}</dd></div>}
          {lead.consent_accepted && lead.consent_at && <div><dt className="text-muted">Autorizou contato (LGPD)</dt><dd className="font-medium">{fmtShortDate(lead.consent_at as string)}</dd></div>}
          {lead.lost_reason && <div><dt className="text-muted">Motivo da perda</dt><dd className="font-medium">{lead.lost_reason}</dd></div>}
        </dl>
        {lead.message && <p className="mt-4 whitespace-pre-line rounded-xl bg-slate-100 p-3 text-sm">{lead.message}</p>}
        {lead.contact_id && <p className="mt-4 text-sm"><Link className="font-medium underline" href={`/app/contatos/${lead.contact_id}`}>Abrir a ficha do contato →</Link></p>}
      </section>

      <section aria-labelledby="acomp" className="panel p-4 sm:p-6">
        <h2 id="acomp" className="font-display text-xl">Acompanhamento</h2>
        <div className="mt-4">
          <LeadControls
            leadId={lead.id} name={lead.name} stages={(stages ?? []) as { id: string; name: string; kind: string }[]} stageId={(lead.stage_id as string | null) ?? ""}
            nextAction={lead.next_action ?? ""} nextAt={isoToLocalInput(lead.next_action_at as string | null)} notes={lead.notes ?? ""} contactId={lead.contact_id as string | null}
          />
        </div>
      </section>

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
          <div className="pb-3 pt-3"><AppointmentForm leadId={lead.id} propertyId={prop?.id} /></div>
        </details>
        <details className="mt-3 rounded-xl border border-line px-4 py-1.5">
          <summary className="add">Criar tarefa</summary>
          <div className="pb-3 pt-3"><TaskForm leadId={lead.id} propertyId={prop?.id} /></div>
        </details>
      </section>

      <section aria-labelledby="hist" className="panel p-4 sm:p-6">
        <h2 id="hist" className="font-display text-xl">Histórico</h2>
        <div className="mt-4"><ActivityForm leadId={lead.id} /></div>
        <div className="mt-6 border-t border-line pt-5"><ActivityTimeline items={(acts ?? []) as never} /></div>
      </section>
    </div>
  );
}
