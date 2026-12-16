"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { geocode } from "@/lib/geocode";
import { parseNumber, publishBlockers, slugify, youtubeId, type PropertyInput } from "@/lib/properties";

type Result = { ok: true; id: string } | { ok: false; error: string };

const int = (v: string) => {
  const n = parseNumber(v);
  return n === null ? 0 : Math.max(0, Math.round(n));
};
const num = (v: string) => {
  const n = parseNumber(v);
  return n === null ? null : Math.max(0, n);
};

export async function saveProperty(id: string | null, input: PropertyInput): Promise<Result> {
  const ws = await getWorkspace();
  const supabase = await createClient();

  const title = input.title.trim();
  if (title.length < 3) return { ok: false, error: "Informe um título com pelo menos 3 caracteres." };
  if (input.video_url.trim() && !youtubeId(input.video_url)) {
    return { ok: false, error: "O vídeo precisa ser um link do YouTube." };
  }
  const state = input.state.trim().toUpperCase();
  if (state && state.length !== 2) return { ok: false, error: "Use a sigla do estado com 2 letras (ex.: SP)." };

  const row = {
    title,
    description: input.description.trim() || null,
    property_type: input.property_type,
    purpose: input.purpose,
    sale_price: input.purpose === "rent" ? null : num(input.sale_price),
    rent_price: input.purpose === "sale" ? null : num(input.rent_price),
    condo_fee: num(input.condo_fee),
    iptu: num(input.iptu),
    total_area: num(input.total_area),
    built_area: num(input.built_area),
    bedrooms: int(input.bedrooms),
    suites: int(input.suites),
    bathrooms: int(input.bathrooms),
    parking_spaces: int(input.parking_spaces),
    zip_code: input.zip_code.replace(/\D/g, "") || null,
    state: state || null,
    city: input.city.trim() || null,
    neighborhood: input.neighborhood.trim() || null,
    street: input.street.trim() || null,
    number: input.number.trim() || null,
    complement: input.complement.trim() || null,
    show_exact_address: input.show_exact_address,
    video_url: input.video_url.trim() || null,
    is_featured: input.is_featured,
  };

  let propertyId = id;
  const addrKey = (r: { street: string | null; number: string | null; neighborhood: string | null; city: string | null; state: string | null }) =>
    [r.street, r.number, r.neighborhood, r.city, r.state].join("|");
  let coords: { latitude: number; longitude: number } | null = null;
  if (propertyId) {
    const { data: prev } = await supabase.from("properties").select("street, number, neighborhood, city, state, latitude").eq("id", propertyId).maybeSingle();
    if (prev && (prev.latitude == null || addrKey(prev as never) !== addrKey(row as never))) coords = await geocode(row);
  } else {
    coords = await geocode(row);
  }
  if (coords) Object.assign(row, coords);

  if (propertyId) {
    const { error } = await supabase.from("properties").update(row).eq("id", propertyId);
    if (error) return { ok: false, error: "Não foi possível salvar o imóvel. Tente novamente." };
  } else {
    const slug = `${slugify(title) || "imovel"}-${Math.random().toString(36).slice(2, 6)}`;
    const { data, error } = await supabase
      .from("properties")
      .insert({ ...row, slug, organization_id: ws.organization.id, status: "draft" })
      .select("id")
      .single();
    if (error || !data) {
      const msg = error?.message ?? "";
      if (/limit|limite/i.test(msg)) return { ok: false, error: "Você atingiu o limite de imóveis do seu plano." };
      return { ok: false, error: "Não foi possível cadastrar o imóvel. Tente novamente." };
    }
    propertyId = data.id as string;
  }

  if (input.images_rights) {
    // registra a data da primeira declaração; não sobrescreve se já existir
    await supabase.from("properties").update({ images_rights_confirmed_at: new Date().toISOString() }).eq("id", propertyId).is("images_rights_confirmed_at", null);
  } else {
    await supabase.from("properties").update({ images_rights_confirmed_at: null }).eq("id", propertyId);
  }

  // características: troca o conjunto inteiro
  await supabase.from("property_features").delete().eq("property_id", propertyId);
  if (input.feature_ids.length) {
    const { error } = await supabase.from("property_features").insert(
      input.feature_ids.map((feature_option_id) => ({ property_id: propertyId, feature_option_id, organization_id: ws.organization.id })),
    );
    if (error) return { ok: false, error: "O imóvel foi salvo, mas houve erro ao salvar as características." };
  }

  revalidatePath("/app/imoveis");
  return { ok: true, id: propertyId! };
}

export async function setPropertyStatus(id: string, status: string): Promise<{ ok: boolean; error?: string }> {
  await getWorkspace();
  const supabase = await createClient();
  if (!["draft", "published", "hidden", "sold", "rented", "archived"].includes(status)) return { ok: false, error: "Situação inválida." };

  if (status === "published") {
    const { data: p } = await supabase.from("properties").select("*").eq("id", id).maybeSingle();
    if (!p) return { ok: false, error: "Imóvel não encontrado." };
    const { count } = await supabase.from("property_images").select("id", { count: "exact", head: true }).eq("property_id", id);
    const missing = publishBlockers({ ...p, photos: count ?? 0, images_rights: !!p.images_rights_confirmed_at });
    if (missing.length) return { ok: false, error: `Para publicar, falta: ${missing.join(", ")}.` };
  }

  const patch: Record<string, unknown> = { status };
  if (status === "published") patch.published_at = new Date().toISOString();
  const { error } = await supabase.from("properties").update(patch).eq("id", id);
  if (error) return { ok: false, error: "Não foi possível alterar a situação." };
  revalidatePath("/app/imoveis");
  revalidatePath(`/app/imoveis/${id}`);
  return { ok: true };
}

export async function deleteProperty(id: string): Promise<{ ok: boolean; error?: string }> {
  await getWorkspace();
  const supabase = await createClient();
  const { data: imgs } = await supabase.from("property_images").select("storage_path").eq("property_id", id);
  const { error } = await supabase.from("properties").delete().eq("id", id);
  if (error) return { ok: false, error: "Não foi possível excluir. Se houver negociações ligadas ao imóvel, arquive-o em vez de excluir." };
  if (imgs?.length) await supabase.storage.from("property-images").remove(imgs.map((i) => i.storage_path as string));
  revalidatePath("/app/imoveis");
  return { ok: true };
}
