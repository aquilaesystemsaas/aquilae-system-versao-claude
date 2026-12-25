import type { App, Task } from "@/components/crm/agenda-view";
import { shortName, type AppointmentStatus, type TaskPriority } from "@/lib/crm";
import { coverOf, IMG } from "@/lib/photos";
import { whatsappDigits } from "@/lib/site-shared";

/** Compromissos e tarefas do jeito que as telas usam (Agenda, ficha do lead e do contato). */
export const APP_SEL = `id, title, type, starts_at, ends_at, location, notes, status, contact:contacts(id, full_name, phone, whatsapp), lead:leads(id, name, phone, whatsapp), property:properties(id, title, neighborhood, street, number, city, state, ${IMG})`;
export const TASK_SEL = "id, title, description, due_at, priority, status, contact:contacts(id, full_name), lead:leads(id, name), property:properties(id, title)";

type Who = { id: string; phone: string | null; whatsapp: string | null };
type Row = { id: string; title: string; type: string; starts_at: string; ends_at: string | null; location: string | null; notes: string | null; status: string; contact: (Who & { full_name: string }) | null; lead: (Who & { name: string }) | null; property: { id: string; title: string; neighborhood: string | null; street: string | null; number: string | null; city: string | null; state: string | null; images: unknown } | null };
type TRow = { id: string; title: string; description: string | null; due_at: string | null; priority: string; status: string; contact: { id: string; full_name: string } | null; lead: { id: string; name: string } | null; property: { id: string; title: string } | null };

export function toApps(data: unknown): App[] {
  return ((data ?? []) as Row[]).map((a) => {
    const p = a.property, person = a.contact?.full_name ?? a.lead?.name ?? null;
    return {
      id: a.id, title: a.title, type: a.type, starts: a.starts_at, ends: a.ends_at, status: a.status as AppointmentStatus, location: a.location?.trim() || null, notes: a.notes,
      person: person ? shortName(person) : null, contactId: a.contact?.id ?? null, leadId: a.lead?.id ?? null,
      wa: whatsappDigits(a.contact?.whatsapp ?? a.contact?.phone ?? a.lead?.whatsapp ?? a.lead?.phone),
      place: a.location?.trim() || (p ? [p.street, p.number, p.neighborhood, p.city, p.state].filter(Boolean).join(", ") : "") || null,
      property: p ? { id: p.id, title: p.title, hood: p.neighborhood, image: coverOf(p.images) } : null,
    };
  });
}

export function toTasks(data: unknown): Task[] {
  return ((data ?? []) as TRow[]).map((t) => ({
    id: t.id, title: t.title, description: t.description, due: t.due_at, priority: t.priority as TaskPriority, done: t.status === "done",
    person: t.contact ? shortName(t.contact.full_name) : t.lead ? shortName(t.lead.name) : null, href: t.contact ? `/app/contatos/${t.contact.id}` : t.lead ? `/app/leads/${t.lead.id}` : null, property: t.property,
  }));
}
