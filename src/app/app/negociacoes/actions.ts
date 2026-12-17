"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { commissionStatuses, dealTypes, onlyText, type CommissionStatus } from "@/lib/crm";
import { parseNumber } from "@/lib/properties";
import type { FormState } from "@/app/(auth)/actions";

type Result = { ok: boolean; error?: string };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const uid = (v: unknown): string | null => (typeof v === "string" && UUID.test(v) ? v : null);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_VALUE = 1e11;

function refresh(dealId?: string) {
  revalidatePath("/app/negociacoes");
  if (dealId) revalidatePath(`/app/negociacoes/${dealId}`);
  revalidatePath("/app/imoveis");
  revalidatePath("/app", "layout");
}

/** Cria uma negociação (venda ou aluguel) ligada a um contato e/ou imóvel. */
export async function createDeal(_: FormState, fd: FormData): Promise<FormState> {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const type = String(fd.get("deal_type") ?? "sale");
  if (!(type in dealTypes)) return { error: "Tipo inválido." };
  const contactId = uid(fd.get("contact_id"));
  const propertyId = uid(fd.get("property_id"));
  const leadId = uid(fd.get("lead_id"));
  if (!contactId && !propertyId) return { error: "Escolha ao menos o contato ou o imóvel." };
  const value = parseNumber(String(fd.get("value") ?? ""));
  if (value !== null && (value < 0 || value > MAX_VALUE)) return { error: "Valor inválido." };
  const expected = onlyText(fd.get("expected"), 10);
  if (expected && !DATE.test(expected)) return { error: "Data prevista inválida." };

  let title = onlyText(fd.get("title"), 200);
  if (!title) {
    const [c, p] = await Promise.all([
      contactId ? supabase.from("contacts").select("full_name").eq("id", contactId).eq("organization_id", ws.organization.id).maybeSingle() : Promise.resolve({ data: null }),
      propertyId ? supabase.from("properties").select("code, title").eq("id", propertyId).eq("organization_id", ws.organization.id).maybeSingle() : Promise.resolve({ data: null }),
    ]);
    title = [c.data?.full_name, p.data ? `${p.data.code}` : null].filter(Boolean).join(" · ") || "Negociação";
  }

  let stageId = uid(fd.get("stage_id"));
  const { data: stages } = await supabase.from("deal_stages").select("id, kind, name, position").eq("organization_id", ws.organization.id).order("position");
  if (!stageId || !(stages ?? []).some((s) => s.id === stageId && s.kind === "open")) {
    stageId = (stages ?? []).find((s) => s.name === "Em negociação")?.id ?? (stages ?? []).find((s) => s.kind === "open")?.id ?? null;
  }
  if (!stageId) return { error: "Nenhuma etapa do funil encontrada." };

  const { data, error } = await supabase.from("deals").insert({
    organization_id: ws.organization.id, title, deal_type: type, contact_id: contactId, property_id: propertyId, lead_id: leadId,
    stage_id: stageId, value, expected_close_date: expected, notes: onlyText(fd.get("notes"), 5000), assigned_to: ws.userId,
  }).select("id").single();
  if (error || !data) return { error: "Não foi possível criar a negociação." };
  refresh();
  redirect(`/app/negociacoes/${data.id}`);
}

/** Move a negociação de etapa. Ao fechar o negócio, marca o imóvel como vendido/alugado. */
export async function moveDeal(dealId: string, stageId: string, lostReason?: string): Promise<Result & { propertyUpdated?: boolean }> {
  const ws = await getWorkspace();
  if (!uid(dealId) || !uid(stageId)) return { ok: false, error: "Dados inválidos." };
  const supabase = await createClient();
  const { data: stage } = await supabase.from("deal_stages").select("kind").eq("id", stageId).eq("organization_id", ws.organization.id).maybeSingle();
  if (!stage) return { ok: false, error: "Etapa não encontrada." };
  const patch: Record<string, unknown> = { stage_id: stageId };
  if (stage.kind === "lost") {
    const reason = (lostReason ?? "").trim().slice(0, 200);
    if (!reason) return { ok: false, error: "Informe o motivo da perda." };
    patch.lost_reason = reason;
  } else patch.lost_reason = null;
  const { data: deal, error } = await supabase.from("deals").update(patch).eq("id", dealId).eq("organization_id", ws.organization.id).select("deal_type, property_id").maybeSingle();
  if (error || !deal) return { ok: false, error: "Não foi possível mover a negociação." };

  let propertyUpdated = false;
  if (stage.kind === "won" && deal.property_id) {
    const { error: pe } = await supabase.from("properties").update({ status: deal.deal_type === "rent" ? "rented" : "sold" }).eq("id", deal.property_id).eq("organization_id", ws.organization.id);
    propertyUpdated = !pe;
  }
  refresh(dealId);
  return { ok: true, propertyUpdated };
}

export async function saveDeal(_: FormState, fd: FormData): Promise<FormState> {
  const ws = await getWorkspace();
  const id = uid(fd.get("id"));
  if (!id) return { error: "Negociação inválida." };
  const title = onlyText(fd.get("title"), 200);
  if (!title || title.length < 2) return { error: "Dê um nome à negociação." };
  const value = parseNumber(String(fd.get("value") ?? ""));
  if (value !== null && (value < 0 || value > MAX_VALUE)) return { error: "Valor inválido." };
  const expected = onlyText(fd.get("expected"), 10);
  if (expected && !DATE.test(expected)) return { error: "Data prevista inválida." };
  const type = String(fd.get("deal_type") ?? "sale");
  if (!(type in dealTypes)) return { error: "Tipo inválido." };
  const supabase = await createClient();
  const { error } = await supabase.from("deals").update({
    title, value, expected_close_date: expected, deal_type: type, notes: onlyText(fd.get("notes"), 5000),
    contact_id: uid(fd.get("contact_id")), property_id: uid(fd.get("property_id")),
  }).eq("id", id).eq("organization_id", ws.organization.id);
  if (error) return { error: "Não foi possível salvar." };
  refresh(id);
  return { message: "Negociação salva." };
}

/** Uma comissão por negociação (percentual e/ou valor). */
export async function saveCommission(_: FormState, fd: FormData): Promise<FormState> {
  const ws = await getWorkspace();
  const dealId = uid(fd.get("deal_id"));
  if (!dealId) return { error: "Negociação inválida." };
  const supabase = await createClient();
  const { data: deal } = await supabase.from("deals").select("value").eq("id", dealId).eq("organization_id", ws.organization.id).maybeSingle();
  if (!deal) return { error: "Negociação não encontrada." };

  const pct = parseNumber(String(fd.get("percentage") ?? ""));
  if (pct !== null && (pct < 0 || pct > 100)) return { error: "O percentual deve ficar entre 0 e 100." };
  let amount = parseNumber(String(fd.get("amount") ?? ""));
  if (amount === null && pct !== null && deal.value != null) amount = Math.round(Number(deal.value) * pct) / 100;
  if (amount === null) return { error: "Informe o percentual (com o valor da negociação preenchido) ou o valor da comissão." };
  if (amount < 0 || amount > MAX_VALUE) return { error: "Valor da comissão inválido." };
  const status = String(fd.get("status") ?? "expected") as CommissionStatus;
  if (!(status in commissionStatuses)) return { error: "Situação inválida." };
  const due = onlyText(fd.get("due"), 10);
  if (due && !DATE.test(due)) return { error: "Data de recebimento prevista inválida." };

  const row = {
    percentage: pct, amount, status, due_date: due, notes: onlyText(fd.get("notes"), 2000),
    received_at: status === "received" ? new Date().toISOString() : null,
  };
  const { data: existing } = await supabase.from("commissions").select("id, received_at").eq("deal_id", dealId).eq("organization_id", ws.organization.id).order("created_at").limit(1).maybeSingle();
  const { error } = existing
    ? await supabase.from("commissions").update({ ...row, received_at: status === "received" ? existing.received_at ?? row.received_at : null }).eq("id", existing.id)
    : await supabase.from("commissions").insert({ ...row, organization_id: ws.organization.id, deal_id: dealId });
  if (error) return { error: "Não foi possível salvar a comissão." };
  refresh(dealId);
  return { message: "Comissão salva." };
}

export async function deleteDeal(dealId: string): Promise<Result> {
  const ws = await getWorkspace();
  if (!uid(dealId)) return { ok: false, error: "Negociação inválida." };
  const supabase = await createClient();
  const { error } = await supabase.from("deals").delete().eq("id", dealId).eq("organization_id", ws.organization.id);
  if (error) return { ok: false, error: "Não foi possível excluir." };
  refresh();
  return { ok: true };
}
