"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { contactKinds, interestLevels, onlyText, type InterestLevel } from "@/lib/crm";
import { propertyTypes, parseNumber } from "@/lib/properties";
import type { FormState } from "@/app/(auth)/actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseTags(v: FormDataEntryValue | null): string[] {
  return Array.from(new Set(String(v ?? "").split(",").map((t) => t.trim().slice(0, 30)).filter(Boolean))).slice(0, 15);
}

/** Cria (sem id) ou atualiza (com id) um contato. */
export async function saveContact(_: FormState, fd: FormData): Promise<FormState> {
  const ws = await getWorkspace();
  const rawId = String(fd.get("id") ?? "");
  const id = UUID.test(rawId) ? rawId : null;
  const full_name = onlyText(fd.get("full_name"), 200);
  if (!full_name || full_name.length < 2) return { error: "Informe o nome." };
  const kind = String(fd.get("kind") ?? "client");
  if (!(kind in contactKinds)) return { error: "Tipo inválido." };
  const email = onlyText(fd.get("email"), 254);
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return { error: "E-mail inválido." };
  const state = onlyText(fd.get("state"), 2)?.toUpperCase() ?? null;
  if (state && !/^[A-Z]{2}$/.test(state)) return { error: "Use a sigla do estado com 2 letras (ex.: SP)." };
  const birth = onlyText(fd.get("birth_date"), 10);
  if (birth && !/^\d{4}-\d{2}-\d{2}$/.test(birth)) return { error: "Data de nascimento inválida." };

  const row = {
    full_name, kind, email, state, birth_date: birth,
    phone: onlyText(fd.get("phone"), 30), whatsapp: onlyText(fd.get("whatsapp"), 30),
    city: onlyText(fd.get("city"), 120), notes: onlyText(fd.get("notes"), 5000), tags: parseTags(fd.get("tags")),
  };
  const supabase = await createClient();
  if (id) {
    const { error } = await supabase.from("contacts").update(row).eq("id", id).eq("organization_id", ws.organization.id);
    if (error) return { error: "Não foi possível salvar." };
    revalidatePath("/app/contatos");
    revalidatePath(`/app/contatos/${id}`);
    return { message: "Contato salvo." };
  }
  const { data, error } = await supabase.from("contacts").insert({ ...row, organization_id: ws.organization.id }).select("id").single();
  if (error || !data) return { error: "Não foi possível salvar." };
  revalidatePath("/app/contatos");
  redirect(`/app/contatos/${data.id}`);
}

export async function deleteContact(contactId: string): Promise<{ ok: boolean; error?: string }> {
  const ws = await getWorkspace();
  if (!UUID.test(contactId)) return { ok: false, error: "Contato inválido." };
  const supabase = await createClient();
  const { error } = await supabase.from("contacts").delete().eq("id", contactId).eq("organization_id", ws.organization.id);
  if (error) return { ok: false, error: "Não foi possível excluir." };
  revalidatePath("/app/contatos");
  revalidatePath("/app/leads");
  revalidatePath("/app", "layout");
  return { ok: true };
}

/** Salva "o que o cliente procura". Campos em branco ficam sem filtro. */
export async function saveSearchProfile(_: FormState, fd: FormData): Promise<FormState> {
  const ws = await getWorkspace();
  const id = String(fd.get("id") ?? "");
  if (!UUID.test(id)) return { error: "Contato inválido." };
  const purpose = String(fd.get("purpose") ?? "");
  if (purpose && purpose !== "sale" && purpose !== "rent") return { error: "Escolha comprar ou alugar." };
  const types = fd.getAll("types").map(String).filter((t) => t in propertyTypes).slice(0, 12);
  const min = parseNumber(String(fd.get("min") ?? "")), max = parseNumber(String(fd.get("max") ?? ""));
  if ((min != null && min < 0) || (max != null && max < 0)) return { error: "Valores não podem ser negativos." };
  if (min != null && max != null && min > max) return { error: "O valor mínimo não pode ser maior que o máximo." };
  const int = (k: string) => { const v = String(fd.get(k) ?? ""); if (v === "") return null; const n = Number(v); return Number.isInteger(n) && n >= 0 && n <= 20 ? n : null; };
  const hoods = Array.from(new Set(String(fd.get("hoods") ?? "").split(",").map((t) => t.trim().slice(0, 60)).filter(Boolean))).slice(0, 15);
  const supabase = await createClient();
  const { error } = await supabase.from("contacts").update({
    want_purpose: purpose || null, want_types: types, want_min_price: min, want_max_price: max,
    want_city: onlyText(fd.get("city"), 120), want_neighborhoods: hoods, want_min_bedrooms: int("bedrooms"), want_min_parking: int("parking"),
  }).eq("id", id).eq("organization_id", ws.organization.id);
  if (error) return { error: "Não foi possível salvar." };
  revalidatePath(`/app/contatos/${id}`);
  return { message: "Perfil salvo. Os imóveis compatíveis foram atualizados." };
}

/** Marca (ou remove, com level = null) o interesse do contato em um imóvel. */
export async function setInterest(contactId: string, propertyId: string, level: string | null): Promise<{ ok: boolean; error?: string }> {
  const ws = await getWorkspace();
  if (!UUID.test(contactId) || !UUID.test(propertyId)) return { ok: false, error: "Dados inválidos." };
  const supabase = await createClient();
  if (level === null) {
    const { error } = await supabase.from("property_interests").delete().eq("contact_id", contactId).eq("property_id", propertyId).eq("organization_id", ws.organization.id);
    if (error) return { ok: false, error: "Não foi possível remover." };
  } else {
    if (!(level in interestLevels)) return { ok: false, error: "Nível inválido." };
    const { error } = await supabase.from("property_interests").upsert({ organization_id: ws.organization.id, contact_id: contactId, property_id: propertyId, level: level as InterestLevel }, { onConflict: "contact_id,property_id" });
    if (error) return { ok: false, error: "Não foi possível salvar." };
  }
  revalidatePath(`/app/contatos/${contactId}`);
  return { ok: true };
}
