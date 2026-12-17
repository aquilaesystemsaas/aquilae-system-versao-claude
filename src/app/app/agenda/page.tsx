import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { AppointmentForm, TaskForm } from "@/components/crm/schedule-forms";
import { AppointmentItem, TaskItem, type AppointmentView, type TaskView } from "@/components/crm/agenda-items";
import { dayKey, fmtDateTime, fmtDay, fmtTime } from "@/lib/crm";

export const metadata = { title: "Agenda" };
export const dynamic = "force-dynamic";

type Rel = { id: string; full_name?: string; name?: string } | null;

export default async function AgendaPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const now = new Date();
  const today = dayKey(now);
  const startToday = new Date(`${today}T00:00:00-03:00`).toISOString();
  const org = ws.organization.id;

  const [{ data: apps }, { data: past }, { data: open }, { data: doneTasks }, { data: contacts }, { data: props }] = await Promise.all([
    supabase.from("appointments").select("id, title, type, starts_at, ends_at, location, notes, status, contact:contacts(id, full_name), lead:leads(id, name), property:properties(code)").eq("organization_id", org).gte("starts_at", startToday).order("starts_at").limit(120),
    // compromissos que já passaram e continuam "agendado": precisam ser atualizados
    supabase.from("appointments").select("id, title, type, starts_at, ends_at, location, notes, status, contact:contacts(id, full_name), lead:leads(id, name), property:properties(code)").eq("organization_id", org).eq("status", "scheduled").lt("starts_at", startToday).order("starts_at", { ascending: false }).limit(30),
    supabase.from("tasks").select("id, title, description, due_at, priority, status, contact:contacts(id, full_name), lead:leads(id, name), property:properties(code)").eq("organization_id", org).eq("status", "pending").order("due_at", { nullsFirst: false }).limit(200),
    supabase.from("tasks").select("id, title, description, due_at, priority, status, contact:contacts(id, full_name), lead:leads(id, name), property:properties(code)").eq("organization_id", org).eq("status", "done").order("completed_at", { ascending: false }).limit(10),
    supabase.from("contacts").select("id, full_name").eq("organization_id", org).order("full_name").limit(300),
    supabase.from("properties").select("id, code, title").eq("organization_id", org).order("code").limit(300),
  ]);

  const rel = (r: unknown, key: "full_name" | "name") => { const x = r as Rel; return x ? { id: x.id, name: String(x[key] ?? "") } : null; };
  const appView = (a: NonNullable<typeof apps>[number]): AppointmentView => ({
    id: a.id, title: a.title, type: a.type as AppointmentView["type"], location: a.location, notes: a.notes, status: a.status as AppointmentView["status"],
    timeLabel: `${fmtDateTime(a.starts_at as string)}${a.ends_at ? `–${fmtTime(a.ends_at as string)}` : ""}`,
    contact: rel(a.contact, "full_name"), lead: rel(a.lead, "name"), property: (a.property as unknown as { code: string } | null)?.code ?? null,
  });
  const taskView = (t: NonNullable<typeof open>[number]): TaskView => ({
    id: t.id, title: t.title, description: t.description, dueLabel: t.due_at ? fmtDateTime(t.due_at as string) : null,
    overdue: Boolean(t.due_at && new Date(t.due_at as string).getTime() < now.getTime()), priority: t.priority as TaskView["priority"], done: t.status === "done",
    contact: rel(t.contact, "full_name"), lead: rel(t.lead, "name"), property: (t.property as unknown as { code: string } | null)?.code ?? null,
  });

  const byDay = new Map<string, NonNullable<typeof apps>>();
  (apps ?? []).forEach((a) => { const k = dayKey(a.starts_at as string); byDay.set(k, [...(byDay.get(k) ?? []), a]); });
  const tomorrow = dayKey(new Date(now.getTime() + 86400000));
  const dayTitle = (k: string, sample: string) => (k === today ? "Hoje" : k === tomorrow ? "Amanhã" : fmtDay(sample));

  const contactOpts = (contacts ?? []).map((c) => ({ id: c.id, label: c.full_name }));
  const propOpts = (props ?? []).map((p) => ({ id: p.id, label: `${p.code} — ${p.title}` }));
  const overdueCount = (open ?? []).filter((t) => t.due_at && new Date(t.due_at as string).getTime() < now.getTime()).length;

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <div>
        <h1 className="font-display text-3xl">Agenda</h1>
        <p className="mt-1 text-muted">Suas visitas, reuniões e tarefas. Horário de Brasília.</p>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="comp" className="space-y-4">
          <h2 id="comp" className="font-display text-2xl">Compromissos</h2>
          <details className="rounded-xl border border-line bg-white p-3">
            <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">+ Agendar visita ou reunião</summary>
            <div className="pt-3"><AppointmentForm contacts={contactOpts} properties={propOpts} /></div>
          </details>

          {(past ?? []).length > 0 && (
            <div className="rounded-xl border border-gold/50 p-3">
              <h3 className="text-sm font-semibold">Já passaram: o que aconteceu?</h3>
              <ul className="mt-2 space-y-2">{(past ?? []).map((a) => <AppointmentItem key={a.id} a={appView(a)} />)}</ul>
            </div>
          )}

          {byDay.size === 0 && <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">Nenhum compromisso a partir de hoje.</p>}
          {Array.from(byDay.entries()).map(([k, items]) => (
            <div key={k}>
              <h3 className="mb-2 text-sm font-semibold capitalize">{dayTitle(k, items[0].starts_at as string)}</h3>
              <ul className="space-y-2">{items.map((a) => <AppointmentItem key={a.id} a={appView(a)} />)}</ul>
            </div>
          ))}
        </section>

        <section aria-labelledby="tar" className="space-y-4">
          <h2 id="tar" className="font-display text-2xl">Tarefas{overdueCount > 0 && <span className="ml-3 rounded-full bg-red-100 px-2.5 py-0.5 align-middle font-sans text-xs font-semibold text-red-800">{overdueCount} atrasada{overdueCount > 1 ? "s" : ""}</span>}</h2>
          <details className="rounded-xl border border-line bg-white p-3">
            <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">+ Criar tarefa</summary>
            <div className="pt-3"><TaskForm contacts={contactOpts} properties={propOpts} /></div>
          </details>
          {(open ?? []).length === 0 && <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">Nenhuma tarefa pendente. Bom trabalho!</p>}
          <ul className="space-y-2">{(open ?? []).map((t) => <TaskItem key={t.id} t={taskView(t)} />)}</ul>
          {(doneTasks ?? []).length > 0 && (
            <details>
              <summary className="min-h-11 cursor-pointer py-2 text-sm text-muted">Concluídas recentemente</summary>
              <ul className="mt-2 space-y-2">{(doneTasks ?? []).map((t) => <TaskItem key={t.id} t={taskView(t)} />)}</ul>
            </details>
          )}
        </section>
      </div>
    </div>
  );
}
