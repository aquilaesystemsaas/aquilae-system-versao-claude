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
import { contactKinds, fmtDateTime, type ContactKind } from "@/lib/crm";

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

  const [{ data: acts }, { data: leads }, { data: tasks }, { data: apps }] = await Promise.all([
    supabase.from("activities").select("id, type, subject, content, occurred_at").eq("organization_id", ws.organization.id).eq("contact_id", id).order("occurred_at", { ascending: false }).limit(100),
    supabase.from("leads").select("id, name, status, created_at, property:properties(code, title)").eq("organization_id", ws.organization.id).eq("contact_id", id).order("created_at", { ascending: false }),
    supabase.from("tasks").select("id, title, description, due_at, priority, status").eq("organization_id", ws.organization.id).eq("contact_id", id).neq("status", "canceled").order("status", { ascending: false }).order("due_at", { nullsFirst: false }),
    supabase.from("appointments").select("id, title, type, starts_at, location, notes, status").eq("organization_id", ws.organization.id).eq("contact_id", id).order("starts_at", { ascending: false }).limit(20),
  ]);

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
          <div className="min-w-0">
            <h1 className="font-display text-3xl md:text-4xl">{c.full_name}</h1>
            <p className="mt-1 text-sm text-muted">{contactKinds[c.kind as ContactKind] ?? c.kind} · cadastrado em {fmtDateTime(c.created_at as string)}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="btn btn-gold !py-2.5">WhatsApp<span className="sr-only"> (nova aba)</span></a>}
            {tel && <a href={`tel:${tel}`} className="btn btn-ghost-dark !py-2.5">Ligar</a>}
            {c.email && <a href={`mailto:${c.email}`} className="btn btn-ghost-dark !py-2.5">E-mail</a>}
          </div>
        </div>
      </div>

      {(leads ?? []).length > 0 && (
        <section aria-labelledby="leads" className="rounded-2xl border border-line bg-white p-4 sm:p-6">
          <h2 id="leads" className="font-display text-xl">Atendimentos (leads)</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {(leads ?? []).map((l) => {
              const p = l.property as unknown as { code: string; title: string } | null;
              return <li key={l.id}><Link className="font-medium underline" href={`/app/leads/${l.id}`}>{l.name}</Link><span className="text-muted"> · {fmtDateTime(l.created_at as string)}{p ? ` · ${p.code} ${p.title}` : ""}</span></li>;
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="agenda" className="rounded-2xl border border-line bg-white p-4 sm:p-6">
        <h2 id="agenda" className="font-display text-xl">Visitas e tarefas</h2>
        {(appViews.length > 0 || taskViews.length > 0) && (
          <ul className="mt-4 space-y-2">
            {appViews.map((a) => <AppointmentItem key={a.id} a={a} />)}
            {taskViews.map((t) => <TaskItem key={t.id} t={t} />)}
          </ul>
        )}
        <details className="mt-4 rounded-xl border border-line p-3">
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">+ Agendar visita ou reunião</summary>
          <div className="pt-3"><AppointmentForm contactId={c.id} /></div>
        </details>
        <details className="mt-3 rounded-xl border border-line p-3">
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">+ Criar tarefa</summary>
          <div className="pt-3"><TaskForm contactId={c.id} /></div>
        </details>
      </section>

      <section aria-labelledby="hist" className="rounded-2xl border border-line bg-white p-4 sm:p-6">
        <h2 id="hist" className="font-display text-xl">Histórico</h2>
        <div className="mt-4"><ActivityForm contactId={c.id} /></div>
        <div className="mt-6 border-t border-line pt-5"><ActivityTimeline items={(acts ?? []) as never} /></div>
      </section>

      <section aria-labelledby="dados" className="rounded-2xl border border-line bg-white p-4 sm:p-6">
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
