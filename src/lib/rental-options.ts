import type { SupabaseClient } from "@supabase/supabase-js";

/** Imóveis e contatos para o formulário de aluguel. */
export async function rentalOptions(supabase: SupabaseClient, org: string, keepProperty?: string | null) {
  const [{ data: props }, { data: contacts }] = await Promise.all([
    supabase.from("properties").select("id, code, title, rent_price, purpose, status").eq("organization_id", org).neq("status", "archived").order("code").limit(500),
    supabase.from("contacts").select("id, full_name, phone, whatsapp").eq("organization_id", org).order("full_name").limit(500),
  ]);
  return {
    properties: (props ?? []).filter((p) => p.purpose !== "sale" || p.id === keepProperty).map((p) => ({ id: p.id as string, title: p.title as string, label: `${p.code} — ${p.title}`, rent: p.rent_price != null ? Number(p.rent_price) : null, rented: p.status === "rented" })),
    contacts: (contacts ?? []).map((c) => ({ id: c.id as string, name: c.full_name as string, phone: ((c.whatsapp ?? c.phone) as string | null) ?? "" })),
  };
}
