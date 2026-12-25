"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import {
  activityTypes, appointmentStatuses, appointmentTypes, contactActivityTypes, localToIso, taskPriorities,
  type ActivityType, type AppointmentStatus, type AppointmentType, type TaskPriority,
} from "@/lib/crm";

export type Result = { ok: boolean; error?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const id = (v: unknown): string | null => (typeof v === "string" && UUID.test(v) ? v : null);

function refresh() {
  revalidatePath("/app/leads");
  revalidatePath("/app/contatos");
  revalidatePath("/app/agenda");
  revalidatePath("/app/negociacoes");
  revalidatePath("/app", "layout");
}

/** Primeira linha vira o resumo; o resto vira detalhe. */
function splitText(text: string): { subject: string; content: string | null } {
  const t = text.trim();
  const [first, ...rest] = t.split("\n");
  if (first.length <= 160 && rest.join("\n").trim() === "") return { subject: first, content: null };
  if (first.length <= 160) return { subject: first, content: rest.join("\n").trim().slice(0, 5000) || null };
  return { subject: first.slice(0, 160), content: t.slice(0, 5000) };
}

/** Lança uma anotação, ligação, conversa etc. no histórico de um lead e/ou contato. */
export async function addActivity(input: { leadId?: string | null; contactId?: string | null; dealId?: string | null; type: string; text: string }): Promise<Result> {
  const ws = await getWorkspace();
  const type = input.type as ActivityType;
  if (!(type in activityTypes)) return { ok: false, error: "Tipo inválido." };
  const text = (input.text ?? "").trim();
  if (text.length < 2) return { ok: false, error: "Escreva o que aconteceu." };
  let leadId = id(input.leadId);
  let contactId = id(input.contactId);
  const dealId = id(input.dealId);
  let propertyId: string | null = null;
  if (!leadId && !contactId && !dealId) return { ok: false, error: "Escolha um lead, contato ou negociação." };
  const supabase = await createClient();
  if (dealId) {
    const { data: deal } = await supabase.from("deals").select("id, contact_id, lead_id, property_id").eq("id", dealId).eq("organization_id", ws.organization.id).maybeSingle();
    if (!deal) return { ok: false, error: "Negociação não encontrada." };
    contactId = contactId ?? (deal.contact_id as string | null);
    leadId = leadId ?? (deal.lead_id as string | null);
    propertyId = deal.property_id as string | null;
  }
  if (leadId) {
    const { data: lead } = await supabase.from("leads").select("id, contact_id").eq("id", leadId).eq("organization_id", ws.organization.id).maybeSingle();
    if (!lead) return { ok: false, error: "Lead não encontrado." };
    contactId = contactId ?? (lead.contact_id as string | null);
  }
  const { subject, content } = splitText(text);
  const { error } = await supabase.from("activities").insert({ organization_id: ws.organization.id, lead_id: leadId, contact_id: contactId, deal_id: dealId, property_id: propertyId, type, subject, content, created_by: ws.userId });
  if (error) return { ok: false, error: "Não foi possível salvar." };
  if (leadId && contactActivityTypes.includes(type)) await supabase.from("leads").update({ last_contact_at: new Date().toISOString() }).eq("id", leadId).eq("organization_id", ws.organization.id);
  refresh();
  return { ok: true };
}

type TaskInput = { title: string; due?: string | null; priority?: string; description?: string; contactId?: string | null; leadId?: string | null; propertyId?: string | null };

export async function createTask(input: TaskInput): Promise<Result> {
  const ws = await getWorkspace();
  const title = (input.title ?? "").trim().slice(0, 200);
  if (title.length < 2) return { ok: false, error: "Dê um nome à tarefa." };
  const priority = (input.priority ?? "medium") as TaskPriority;
  if (!(priority in taskPriorities)) return { ok: false, error: "Prioridade inválida." };
  const due = localToIso(input.due);
  if (input.due && !due) return { ok: false, error: "Data inválida." };
  const supabase = await createClient();
  const { error } = await supabase.from("tasks").insert({
    organization_id: ws.organization.id, title, priority, due_at: due, reminder_at: due,
    description: (input.description ?? "").trim().slice(0, 2000) || null,
    contact_id: id(input.contactId), lead_id: id(input.leadId), property_id: id(input.propertyId),
    created_by: ws.userId, assigned_to: ws.userId,
  });
  if (error) return { ok: false, error: "Não foi possível salvar a tarefa." };
  refresh();
  return { ok: true };
}

export async function setTaskDone(taskId: string, done: boolean): Promise<Result> {
  const ws = await getWorkspace();
  if (!id(taskId)) return { ok: false, error: "Tarefa inválida." };
  const supabase = await createClient();
  const { error } = await supabase.from("tasks").update({ status: done ? "done" : "pending", completed_at: done ? new Date().toISOString() : null }).eq("id", taskId).eq("organization_id", ws.organization.id);
  if (error) return { ok: false, error: "Não foi possível atualizar." };
  refresh();
  return { ok: true };
}

export async function deleteTask(taskId: string): Promise<Result> {
  const ws = await getWorkspace();
  if (!id(taskId)) return { ok: false, error: "Tarefa inválida." };
  const supabase = await createClient();
  const { error } = await supabase.from("tasks").delete().eq("id", taskId).eq("organization_id", ws.organization.id);
  if (error) return { ok: false, error: "Não foi possível excluir." };
  refresh();
  return { ok: true };
}

type AppointmentInput = {
  title: string; type: string; start: string; minutes?: number; location?: string; notes?: string;
  contactId?: string | null; leadId?: string | null; propertyId?: string | null; reminderMinutes?: number | null;
};

export async function createAppointment(input: AppointmentInput): Promise<Result> {
  const ws = await getWorkspace();
  const title = (input.title ?? "").trim().slice(0, 200);
  if (title.length < 2) return { ok: false, error: "Dê um nome ao compromisso." };
  const type = input.type as AppointmentType;
  if (!(type in appointmentTypes)) return { ok: false, error: "Tipo inválido." };
  const start = localToIso(input.start);
  if (!start) return { ok: false, error: "Escolha data e hora." };
  const minutes = Math.min(Math.max(Math.round(Number(input.minutes) || 60), 15), 24 * 60);
  const ends = new Date(new Date(start).getTime() + minutes * 60000).toISOString();
  const reminder = input.reminderMinutes != null && Number.isFinite(Number(input.reminderMinutes)) ? Math.min(Math.max(Math.round(Number(input.reminderMinutes)), 0), 7 * 24 * 60) : null;
  const leadId = id(input.leadId);
  let contactId = id(input.contactId);
  const supabase = await createClient();
  if (leadId && !contactId) {
    const { data: lead } = await supabase.from("leads").select("contact_id").eq("id", leadId).eq("organization_id", ws.organization.id).maybeSingle();
    contactId = (lead?.contact_id as string | null) ?? null;
  }
  const { error } = await supabase.from("appointments").insert({
    organization_id: ws.organization.id, title, type, starts_at: start, ends_at: ends,
    location: (input.location ?? "").trim().slice(0, 300) || null, notes: (input.notes ?? "").trim().slice(0, 2000) || null,
    contact_id: contactId, lead_id: leadId, property_id: id(input.propertyId), reminder_minutes: reminder, assigned_to: ws.userId,
  });
  if (error) return { ok: false, error: "Não foi possível salvar o compromisso." };
  if (leadId || contactId) {
    await supabase.from("activities").insert({ organization_id: ws.organization.id, lead_id: leadId, contact_id: contactId, type: "system", subject: `Agendado: ${title}`, created_by: ws.userId });
  }
  refresh();
  return { ok: true };
}

export async function setAppointmentStatus(appointmentId: string, status: string): Promise<Result> {
  const ws = await getWorkspace();
  if (!id(appointmentId)) return { ok: false, error: "Compromisso inválido." };
  if (!(status in appointmentStatuses)) return { ok: false, error: "Situação inválida." };
  const supabase = await createClient();
  const { data: ap, error } = await supabase.from("appointments").update({ status: status as AppointmentStatus }).eq("id", appointmentId).eq("organization_id", ws.organization.id).select("title, type, lead_id, contact_id").maybeSingle();
  if (error || !ap) return { ok: false, error: "Não foi possível atualizar." };
  if (status === "scheduled" && (ap.lead_id || ap.contact_id)) {
    // a pessoa voltou atrás logo depois de marcar: tira do histórico o registro que acabou de entrar
    let q = supabase.from("activities").delete().eq("organization_id", ws.organization.id).eq("created_by", ws.userId).eq("subject", `Realizado: ${ap.title}`).gte("created_at", new Date(Date.now() - 300000).toISOString());
    q = ap.contact_id ? q.eq("contact_id", ap.contact_id) : q.eq("lead_id", ap.lead_id);
    await q;
  }
  if (status === "done" && (ap.lead_id || ap.contact_id)) {
    await supabase.from("activities").insert({
      organization_id: ws.organization.id, lead_id: ap.lead_id, contact_id: ap.contact_id,
      type: ap.type === "visit" ? "visit" : ap.type === "call" ? "call" : "meeting", subject: `Realizado: ${ap.title}`, created_by: ws.userId,
    });
    if (ap.lead_id) await supabase.from("leads").update({ last_contact_at: new Date().toISOString() }).eq("id", ap.lead_id).eq("organization_id", ws.organization.id);
  }
  refresh();
  return { ok: true };
}

export async function deleteAppointment(appointmentId: string): Promise<Result> {
  const ws = await getWorkspace();
  if (!id(appointmentId)) return { ok: false, error: "Compromisso inválido." };
  const supabase = await createClient();
  const { error } = await supabase.from("appointments").delete().eq("id", appointmentId).eq("organization_id", ws.organization.id);
  if (error) return { ok: false, error: "Não foi possível excluir." };
  refresh();
  return { ok: true };
}

/** Lead rápido do botão +: nome e WhatsApp. O resto a pessoa completa depois, na ficha. */
export async function quickLead(input: { name: string; phone: string; propertyId?: string | null }): Promise<Result & { id?: string }> {
  const ws = await getWorkspace();
  const name = (input.name ?? "").trim().slice(0, 200);
  const phone = (input.phone ?? "").trim().slice(0, 30);
  if (name.length < 2) return { ok: false, error: "Escreva o nome." };
  if (phone.replace(/\D/g, "").length < 10) return { ok: false, error: "Confira o WhatsApp: faltou o DDD ou algum número." };
  const supabase = await createClient();
  let propertyId = id(input.propertyId);
  let rent = false;
  if (propertyId) {
    const { data: p } = await supabase.from("properties").select("id, purpose").eq("id", propertyId).eq("organization_id", ws.organization.id).maybeSingle();
    propertyId = (p?.id as string | undefined) ?? null;
    rent = p?.purpose === "rent";
  }
  const { data, error } = await supabase.from("leads").insert({
    organization_id: ws.organization.id, name, phone, whatsapp: phone, interest: rent ? "rent" : "buy", source_key: "manual", property_id: propertyId, assigned_to: ws.userId,
  }).select("id").single();
  if (error || !data) return { ok: false, error: "Não foi possível salvar o lead." };
  refresh();
  return { ok: true, id: data.id as string };
}

/** Muda dia e hora mantendo a duração. O lembrete do novo horário sai sozinho. */
export async function rescheduleAppointment(appointmentId: string, start: string): Promise<Result> {
  const ws = await getWorkspace();
  if (!id(appointmentId)) return { ok: false, error: "Compromisso inválido." };
  const at = localToIso(start);
  if (!at) return { ok: false, error: "Escolha data e hora." };
  const supabase = await createClient();
  const { data: ap } = await supabase.from("appointments").select("title, starts_at, ends_at, lead_id, contact_id").eq("id", appointmentId).eq("organization_id", ws.organization.id).maybeSingle();
  if (!ap) return { ok: false, error: "Compromisso não encontrado." };
  const span = ap.ends_at ? new Date(ap.ends_at as string).getTime() - new Date(ap.starts_at as string).getTime() : 3600000;
  const { error } = await supabase.from("appointments").update({ starts_at: at, ends_at: new Date(new Date(at).getTime() + Math.max(span, 900000)).toISOString(), status: "scheduled" }).eq("id", appointmentId).eq("organization_id", ws.organization.id);
  if (error) return { ok: false, error: "Não foi possível remarcar." };
  if (ap.lead_id || ap.contact_id) {
    await supabase.from("activities").insert({ organization_id: ws.organization.id, lead_id: ap.lead_id, contact_id: ap.contact_id, type: "system", subject: `Remarcado: ${ap.title}`, created_by: ws.userId });
  }
  refresh();
  return { ok: true };
}
