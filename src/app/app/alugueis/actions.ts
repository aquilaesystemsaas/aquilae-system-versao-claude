"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { onlyText } from "@/lib/crm";
import { parseNumber } from "@/lib/properties";
import { monthOf } from "@/lib/rentals";
import type { FormState } from "@/app/(auth)/actions";

type Result = { ok: boolean; error?: string };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const uid = (v: unknown): string | null => (typeof v === "string" && UUID.test(v) ? v : null);
const isDate = (v: string | null): v is string => Boolean(v && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(new Date(`${v}T12:00:00Z`).getTime()) && new Date(`${v}T12:00:00Z`).toISOString().startsWith(v));

function refresh(id?: string) {
  revalidatePath("/app/alugueis");
  if (id) revalidatePath(`/app/alugueis/${id}`);
  revalidatePath("/app");
}

/** Cria ou altera um contrato de aluguel. */
export async function saveRental(_: FormState, fd: FormData): Promise<FormState> {
  const ws = await getWorkspace();
  const org = ws.organization.id;
  const supabase = await createClient();
  const id = uid(fd.get("id"));
  const propertyId = uid(fd.get("property_id"));
  const contactId = uid(fd.get("contact_id"));

  let label = onlyText(fd.get("property_label"), 200);
  if (propertyId) {
    const { data: p } = await supabase.from("properties").select("title").eq("id", propertyId).eq("organization_id", org).maybeSingle();
    if (!p) return { error: "Imóvel não encontrado." };
    label = label ?? p.title;
  }
  if (!label || label.length < 2) return { error: "Escolha o imóvel ou escreva qual é." };
  const tenant = onlyText(fd.get("tenant_name"), 200);
  if (!tenant || tenant.length < 2) return { error: "Informe o nome do inquilino." };
  const phone = onlyText(fd.get("tenant_phone"), 30);
  if (phone && phone.replace(/\D/g, "").length < 10) return { error: "Informe o WhatsApp com DDD, ou deixe em branco." };
  const amount = parseNumber(String(fd.get("amount") ?? ""));
  if (!amount || amount <= 0 || amount > 1e7) return { error: "Informe o valor do aluguel." };
  const end = onlyText(fd.get("end_date"), 10);
  if (end && !isDate(end)) return { error: "Data do fim do contrato inválida." };

  const base = { property_id: propertyId, property_label: label, contact_id: contactId, tenant_name: tenant, tenant_phone: phone, amount: Math.round(amount * 100) / 100, end_date: end, notes: onlyText(fd.get("notes"), 5000) };

  if (id) {
    const day = Number(fd.get("due_day"));
    if (!Number.isInteger(day) || day < 1 || day > 31) return { error: "O dia do vencimento vai de 1 a 31." };
    const { data, error } = await supabase.from("rentals").update({ ...base, due_day: day }).eq("id", id).eq("organization_id", org).select("id").maybeSingle();
    if (error?.code === "23514") return { error: "O fim do contrato precisa ser depois do primeiro vencimento." };
    if (error || !data) return { error: "Não foi possível salvar. Tente de novo." };
    refresh(id);
    return { message: "Contrato salvo." };
  }

  const first = onlyText(fd.get("first_due"), 10);
  if (!isDate(first)) return { error: "Informe o próximo vencimento." };
  // evita criar anos de meses "vencidos" por engano
  if (new Date(`${first}T12:00:00Z`).getTime() < Date.now() - 366 * 86400000) return { error: "O próximo vencimento está muito antigo. Use a data do primeiro aluguel ainda não pago." };
  if (end && end < first) return { error: "O fim do contrato precisa ser depois do próximo vencimento." };
  const { data, error } = await supabase.from("rentals").insert({ ...base, organization_id: org, first_due: first, due_day: Number(first.slice(8, 10)) }).select("id").single();
  if (error || !data) return { error: "Não foi possível cadastrar o aluguel. Tente de novo." };
  if (propertyId && fd.get("mark_rented") === "on") {
    await supabase.from("properties").update({ status: "rented" }).eq("id", propertyId).eq("organization_id", org);
    revalidatePath("/app/imoveis");
  }
  refresh();
  redirect(`/app/alugueis/${data.id}`);
}

/** Marca como pago o vencimento mostrado na tela. O mês vai junto para um toque duplo nunca pagar dois meses. */
export async function payRent(id: string, due: string): Promise<Result & { paymentId?: string }> {
  const ws = await getWorkspace();
  if (!uid(id) || !isDate(due)) return { ok: false, error: "Dados inválidos." };
  const supabase = await createClient();
  const { data: r } = await supabase.from("rentals").select("amount, status").eq("id", id).eq("organization_id", ws.organization.id).maybeSingle();
  if (!r || r.status !== "active") return { ok: false, error: "Contrato não encontrado ou encerrado." };
  const { data: paid, error } = await supabase.from("rental_payments").insert({ organization_id: ws.organization.id, rental_id: id, month: monthOf(due), amount: r.amount }).select("id").maybeSingle();
  if (error && error.code !== "23505") return { ok: false, error: "Não foi possível marcar como pago." };
  // o aviso de atraso desse contrato deixa de ser novidade
  await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("type", "rentals").eq("data->>rental_id", id).is("read_at", null);
  refresh(id);
  return { ok: true, paymentId: paid?.id as string | undefined };
}

export async function undoPayment(paymentId: string, rentalId: string): Promise<Result> {
  const ws = await getWorkspace();
  if (!uid(paymentId) || !uid(rentalId)) return { ok: false, error: "Dados inválidos." };
  const supabase = await createClient();
  const { error } = await supabase.from("rental_payments").delete().eq("id", paymentId).eq("rental_id", rentalId).eq("organization_id", ws.organization.id);
  if (error) return { ok: false, error: "Não foi possível desfazer." };
  refresh(rentalId);
  return { ok: true };
}

export async function setRentalStatus(id: string, status: "active" | "ended"): Promise<Result> {
  const ws = await getWorkspace();
  if (!uid(id) || !["active", "ended"].includes(status)) return { ok: false, error: "Dados inválidos." };
  const supabase = await createClient();
  const { error } = await supabase.from("rentals").update({ status }).eq("id", id).eq("organization_id", ws.organization.id);
  if (error) return { ok: false, error: "Não foi possível salvar." };
  refresh(id);
  return { ok: true };
}

export async function deleteRental(id: string): Promise<Result> {
  const ws = await getWorkspace();
  if (!uid(id)) return { ok: false, error: "Dados inválidos." };
  const supabase = await createClient();
  const { error } = await supabase.from("rentals").delete().eq("id", id).eq("organization_id", ws.organization.id);
  if (error) return { ok: false, error: "Não foi possível excluir." };
  refresh();
  return { ok: true };
}
