import type { SupabaseClient } from "@supabase/supabase-js";

/** O que o cliente procura (vem das colunas want_* do contato). */
export type SearchProfile = {
  purpose: "sale" | "rent" | null; types: string[]; min: number | null; max: number | null;
  city: string; neighborhoods: string[]; bedrooms: number | null; parking: number | null;
};

export const emptyProfile: SearchProfile = { purpose: null, types: [], min: null, max: null, city: "", neighborhoods: [], bedrooms: null, parking: null };

export function profileFromContact(c: Record<string, unknown>): SearchProfile {
  const n = (v: unknown) => (v == null ? null : Number(v));
  return {
    purpose: c.want_purpose === "sale" || c.want_purpose === "rent" ? c.want_purpose : null,
    types: (c.want_types as string[] | null) ?? [],
    min: n(c.want_min_price), max: n(c.want_max_price),
    city: (c.want_city as string | null) ?? "", neighborhoods: (c.want_neighborhoods as string[] | null) ?? [],
    bedrooms: n(c.want_min_bedrooms), parking: n(c.want_min_parking),
  };
}

export const hasProfile = (p: SearchProfile) =>
  Boolean(p.purpose || p.types.length || p.min != null || p.max != null || p.city || p.neighborhoods.length || p.bedrooms != null || p.parking != null);

export type MatchRow = {
  id: string; code: string; title: string; property_type: string; purpose: string; sale_price: number | null; rent_price: number | null;
  city: string | null; neighborhood: string | null; bedrooms: number | null; parking_spaces: number | null; total_area: number | null;
  property_images: { storage_path: string; is_cover: boolean; position: number }[] | null;
};

const clean = (s: string) => s.replace(/[%,()*\\"'_]/g, " ").trim();

/** Imóveis publicados que combinam com o perfil. Só olha o que o cliente informou. */
export async function findMatches(supabase: SupabaseClient, orgId: string, p: SearchProfile, limit = 12): Promise<MatchRow[]> {
  let q = supabase.from("properties")
    .select("id, code, title, property_type, purpose, sale_price, rent_price, city, neighborhood, bedrooms, parking_spaces, total_area, property_images(storage_path, is_cover, position)")
    .eq("organization_id", orgId).eq("status", "published").order("published_at", { ascending: false }).limit(limit);
  const priceCol = p.purpose === "rent" ? "rent_price" : "sale_price";
  if (p.purpose) q = q.in("purpose", [p.purpose, "both"]);
  if (p.types.length) q = q.in("property_type", p.types);
  if (p.min != null) q = q.gte(priceCol, p.min);
  if (p.max != null) q = q.lte(priceCol, p.max);
  const city = clean(p.city);
  if (city) q = q.ilike("city", `%${city}%`);
  const hoods = p.neighborhoods.map(clean).filter(Boolean);
  if (hoods.length) q = q.or(hoods.map((h) => `neighborhood.ilike.%${h}%`).join(","));
  if (p.bedrooms != null) q = q.gte("bedrooms", p.bedrooms);
  if (p.parking != null) q = q.gte("parking_spaces", p.parking);
  const { data } = await q;
  return (data ?? []) as unknown as MatchRow[];
}
