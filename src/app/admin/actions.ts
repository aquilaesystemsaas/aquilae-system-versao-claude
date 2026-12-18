"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { can, requireAdmin } from "@/lib/admin";

type R = { ok: boolean; error?: string };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function setOrgStatus(orgId: string, status: "active" | "suspended"): Promise<R> {
  const a = await requireAdmin();
  if (!can.suspend(a.role)) return { ok: false, error: "Seu perfil não pode suspender contas." };
  if (!UUID.test(orgId) || !["active", "suspended"].includes(status)) return { ok: false, error: "Dados inválidos." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_org_status", { p_org: orgId, p_status: status });
  if (error) return { ok: false, error: "Não foi possível alterar a conta." };
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function setSubscription(orgId: string, planCode: string, status: string, trialEnds: string): Promise<R> {
  const a = await requireAdmin();
  if (!can.billing(a.role)) return { ok: false, error: "Seu perfil não pode alterar planos." };
  if (!UUID.test(orgId)) return { ok: false, error: "Dados inválidos." };
  let trial: string | null = null;
  if (trialEnds) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(trialEnds)) return { ok: false, error: "Data do fim do teste inválida." };
    trial = new Date(`${trialEnds}T23:59:59-03:00`).toISOString();
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_subscription", { p_org: orgId, p_plan_code: planCode, p_status: status, p_trial_ends: trial });
  if (error) return { ok: false, error: /Plano/.test(error.message) ? "Plano não encontrado." : "Não foi possível alterar a assinatura." };
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function savePlan(planId: string, v: { name: string; description: string; price_monthly: string; price_yearly: string; trial_days: string; features: string; is_active: boolean; is_public: boolean }): Promise<R> {
  const a = await requireAdmin();
  if (!can.billing(a.role)) return { ok: false, error: "Seu perfil não pode alterar planos." };
  if (!UUID.test(planId)) return { ok: false, error: "Dados inválidos." };
  const num = (s: string) => Number(String(s).replace(/\./g, "").replace(",", "."));
  const pm = num(v.price_monthly), py = num(v.price_yearly), td = Math.floor(Number(v.trial_days));
  if (!v.name.trim()) return { ok: false, error: "Informe o nome do plano." };
  if (![pm, py].every((n) => Number.isFinite(n) && n >= 0 && n < 100000)) return { ok: false, error: "Preço inválido." };
  if (!Number.isFinite(td) || td < 0 || td > 90) return { ok: false, error: "Dias de teste: de 0 a 90." };
  const features = v.features.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 20).map((s) => s.slice(0, 120));
  const supabase = await createClient();
  const { error } = await supabase.from("plans").update({
    name: v.name.trim().slice(0, 60), description: v.description.trim().slice(0, 160) || null,
    price_monthly: pm, price_yearly: py, trial_days: td, features, is_active: v.is_active, is_public: v.is_public,
  }).eq("id", planId);
  if (error) return { ok: false, error: "Não foi possível salvar o plano." };
  revalidatePath("/admin/planos");
  revalidatePath("/");
  revalidatePath("/planos");
  return { ok: true };
}

export async function setPrivacyStatus(id: string, status: string): Promise<R> {
  await requireAdmin();
  if (!UUID.test(id) || !["open", "in_progress", "done", "rejected"].includes(status)) return { ok: false, error: "Dados inválidos." };
  const supabase = await createClient();
  const { error } = await supabase.from("privacy_requests").update({ status, resolved_at: status === "done" || status === "rejected" ? new Date().toISOString() : null }).eq("id", id);
  if (error) return { ok: false, error: "Não foi possível atualizar." };
  revalidatePath("/admin/privacidade");
  revalidatePath("/admin");
  return { ok: true };
}
