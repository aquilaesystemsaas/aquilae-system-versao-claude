"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { interests, localToIso, onlyText } from "@/lib/crm";
import type { FormState } from "@/app/(auth)/actions";

type Result = { ok: boolean; error?: string; contactId?: string };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function refresh(leadId?: string) {
  revalidatePath("/app/leads");
  if (leadId) revalidatePath(`/app/leads/${leadId}`);
  revalidatePath("/app/contatos");
  revalidatePath("/app", "layout");
}

/** Move o lead de etapa do funil e mantém a situação (novo, em contato, convertido, perdido) coerente. */
export async function moveLead(leadId: string, stageId: string, lostReason?: string): Promise<Result> {
  const ws = await getWorkspace();
  if (!UUID.test(leadId) || !UUID.test(stageId)) return { ok: false, error: "Dados inválidos." };
  const supabase = await createClient();
  const { data: stage } = await supabase.from("deal_stages").select("id, kind, position").eq("id", stageId).eq("organization_id", ws.organization.id).maybeSingle();
  if (!stage) return { ok: false, error: "Etapa não encontrada." };
  const { data: first } = await supabase.from("deal_stages").select("id").eq("organization_id", ws.organization.id).eq("kind", "open").order("position").limit(1).maybeSingle();

  const patch: Record<string, unknown> = { stage_id: stageId };
  if (stage.kind === "lost") {
    const reason = (lostReason ?? "").trim().slice(0, 200);
    if (!reason) return { ok: false, error: "Informe o motivo da perda." };
    Object.assign(patch, { status: "lost", lost_reason: reason, converted_at: null });
  } else if (stage.kind === "won") {
    Object.assign(patch, { status: "converted", lost_reason: null, converted_at: new Date().toISOString() });
  } else {
    Object.assign(patch, { status: first?.id === stageId ? "new" : "contacted", lost_reason: null, converted_at: null });
    if (first?.id !== stageId) patch.last_contact_at = new Date().toISOString();
  }
  const { data: lead, error } = await supabase.from("leads").update(patch).eq("id", leadId).eq("organization_id", ws.organization.id).select("id, contact_id").maybeSingle();
  if (error || !lead) return { ok: false, error: "Não foi possível mover o lead." };

  let contactId: string | undefined;
  if (stage.kind === "won" && !lead.contact_id) {
    const { data: cid } = await supabase.rpc("convert_lead_to_contact", { p_lead_id: leadId });
    if (cid) contactId = cid as string;
  }
  refresh(leadId);
  return { ok: true, contactId };
}

export async function saveFollowup(leadId: string, input: { nextAction: string; nextAt: string; notes: string }): Promise<Result> {
  const ws = await getWorkspace();
  if (!UUID.test(leadId)) return { ok: false, error: "Lead inválido." };
  const at = localToIso(input.nextAt);
  if (input.nextAt && !at) return { ok: false, error: "Data inválida." };
  const supabase = await createClient();
  const { error } = await supabase.from("leads").update({
    next_action: input.nextAction.trim().slice(0, 200) || null, next_action_at: at, notes: input.notes.trim().slice(0, 5000) || null,
  }).eq("id", leadId).eq("organization_id", ws.organization.id);
  if (error) return { ok: false, error: "Não foi possível salvar." };
  refresh(leadId);
  return { ok: true };
}

export async function convertLead(leadId: string): Promise<Result> {
  await getWorkspace();
  if (!UUID.test(leadId)) return { ok: false, error: "Lead inválido." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("convert_lead_to_contact", { p_lead_id: leadId });
  if (error || !data) return { ok: false, error: "Não foi possível criar o contato." };
  refresh(leadId);
  return { ok: true, contactId: data as string };
}

export async function deleteLead(leadId: string): Promise<Result> {
  const ws = await getWorkspace();
  if (!UUID.test(leadId)) return { ok: false, error: "Lead inválido." };
  const supabase = await createClient();
  // o histórico que só pertence ao lead (sem contato) é apagado junto
  await supabase.from("activities").delete().eq("lead_id", leadId).is("contact_id", null).eq("organization_id", ws.organization.id);
  const { error } = await supabase.from("leads").delete().eq("id", leadId).eq("organization_id", ws.organization.id);
  if (error) return { ok: false, error: "Não foi possível excluir." };
  refresh();
  return { ok: true };
}

/** Lead cadastrado à mão (Instagram, indicação, plantão, telefone...). */
export async function createLead(_: FormState, fd: FormData): Promise<FormState> {
  const ws = await getWorkspace();
  const name = onlyText(fd.get("name"), 200);
  const phone = onlyText(fd.get("phone"), 30);
  const email = onlyText(fd.get("email"), 254);
  if (!name || name.length < 2) return { error: "Informe o nome." };
  if (!phone && !email) return { error: "Informe ao menos um telefone/WhatsApp ou e-mail." };
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return { error: "E-mail inválido." };
  const interest = String(fd.get("interest") ?? "buy");
  if (!(interest in interests)) return { error: "Interesse inválido." };
  const supabase = await createClient();
  const { data: sources } = await supabase.from("lead_sources").select("key").eq("organization_id", ws.organization.id);
  const source = String(fd.get("source") ?? "manual");
  const { data, error } = await supabase.from("leads").insert({
    organization_id: ws.organization.id, name, phone, whatsapp: phone, email, interest,
    source_key: (sources ?? []).some((s) => s.key === source) ? source : "manual",
    message: onlyText(fd.get("message"), 5000), assigned_to: ws.userId,
  }).select("id").single();
  if (error || !data) return { error: "Não foi possível salvar o lead." };
  refresh();
  redirect(`/app/leads/${data.id}`);
}
