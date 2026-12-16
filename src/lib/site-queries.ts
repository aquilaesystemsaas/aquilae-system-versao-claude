import { createPublicClient } from "@/lib/supabase/public";
import type { PublicProperty } from "@/lib/site";

export const PAGE_SIZE = 12;
export type Filters = { finalidade?: string; tipo?: string; local?: string; quartos?: string; pagina?: string; ordem?: string };

export async function searchProperties(orgId: string, f: Filters) {
  let q = createPublicClient().from("public_properties").select("*", { count: "exact" }).eq("organization_id", orgId);
  if (f.finalidade === "sale") q = q.in("purpose", ["sale", "both"]);
  if (f.finalidade === "rent") q = q.in("purpose", ["rent", "both"]);
  if (f.tipo) q = q.eq("property_type", f.tipo);
  const local = (f.local ?? "").trim().replace(/[%,()]/g, " ").slice(0, 60);
  if (local) q = q.or(`city.ilike.%${local}%,neighborhood.ilike.%${local}%,title.ilike.%${local}%`);
  const bed = Number(f.quartos);
  if (bed >= 1 && bed <= 10) q = q.gte("bedrooms", bed);
  if (f.ordem === "menor") q = q.order("sale_price", { ascending: true, nullsFirst: false });
  else if (f.ordem === "maior") q = q.order("sale_price", { ascending: false, nullsFirst: false });
  else q = q.order("is_featured", { ascending: false }).order("published_at", { ascending: false });
  const page = Math.max(1, Number(f.pagina) || 1);
  const { data, count } = await q.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  return { items: (data ?? []) as PublicProperty[], total: count ?? 0, page };
}

export async function getPublicProperty(orgId: string, slug: string) {
  const sb = createPublicClient();
  const { data: p } = await sb.from("public_properties").select("*").eq("organization_id", orgId).eq("slug", slug).maybeSingle();
  if (!p) return null;
  const [{ data: images }, { data: feats }] = await Promise.all([
    sb.from("property_images").select("id, storage_path, alt_text, position, is_cover").eq("property_id", p.id).order("is_cover", { ascending: false }).order("position"),
    sb.from("property_features").select("feature:property_feature_options(name)").eq("property_id", p.id),
  ]);
  return {
    property: p as PublicProperty,
    images: (images ?? []) as { id: string; storage_path: string; alt_text: string | null }[],
    features: (feats ?? []).map((f) => (f.feature as unknown as { name: string } | null)?.name).filter(Boolean) as string[],
  };
}
