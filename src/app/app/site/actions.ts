"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { themes } from "@/lib/site-shared";
import { HEX } from "@/lib/color";
import { cleanSocial, socialNetworks, socialUrl } from "@/lib/social";
import { sanitizeBlocks, type Block, type HeaderStyle, type LayoutKey } from "@/lib/site-layouts";

export type SiteInput = {
  slug: string; theme_preset: string; theme_primary: string; theme_accent: string; broker_name: string; agency_name: string; creci: string; tagline: string; about: string;
  whatsapp: string; whatsapp_message: string; contact_phone: string; contact_email: string; address: string;
  logo_path: string; broker_photo_path: string; hero_image_path: string;
  layout: LayoutKey; header: HeaderStyle; tone: "dark" | "light"; blocks: Block[];
  photo_cutout: boolean; stat_years: string; stat_deals: string;
  social: Record<string, string>;
};

const SLUG = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

export async function saveSite(siteId: string, input: SiteInput): Promise<{ ok: boolean; error?: string }> {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const slug = input.slug.trim().toLowerCase();
  if (!SLUG.test(slug)) return { ok: false, error: "O endereço deve ter de 3 a 40 letras minúsculas, números ou hífen." };
  if (input.theme_preset !== "custom" && !(input.theme_preset in themes)) return { ok: false, error: "Escolha um tema válido." };
  if (input.theme_preset === "custom" && !(HEX.test(input.theme_primary) && HEX.test(input.theme_accent))) return { ok: false, error: "Cor personalizada inválida." };
  if (input.contact_email && !/^\S+@\S+\.\S+$/.test(input.contact_email)) return { ok: false, error: "E-mail de contato inválido." };
  for (const n of socialNetworks) {
    const raw = input.social?.[n.key]?.trim();
    if (raw && !socialUrl(n.key, raw)) return { ok: false, error: `Endereço do ${n.label} inválido. Use o @usuário ou o link do perfil.` };
  }
  for (const k of ["logo_path", "broker_photo_path", "hero_image_path"] as const) {
    if (input[k] && !input[k].startsWith(`${ws.organization.id}/`)) return { ok: false, error: "Imagem inválida." };
  }

  if (!["aquilae", "classico", "moderno", "vitrine", "livre"].includes(input.layout)) return { ok: false, error: "Escolha um layout válido." };
  const blocks = sanitizeBlocks(input.blocks);
  if (input.layout === "livre" && !blocks.some((b) => b.visible)) return { ok: false, error: "No layout Livre, deixe ao menos um bloco visível." };

  const { data: current } = await supabase.from("sites").select("slug, theme, settings").eq("id", siteId).maybeSingle();
  if (!current) return { ok: false, error: "Site não encontrado." };
  if (current.slug !== slug) {
    const { data: free } = await supabase.rpc("is_slug_available", { p_slug: slug });
    if (!free) return { ok: false, error: "Esse endereço não está disponível. Tente outro." };
  }

  const t = (v: string, max: number) => v.trim().slice(0, max) || null;
  const { error } = await supabase.from("sites").update({
    slug,
    theme: { ...(current.theme as object), preset: input.theme_preset, ...(input.theme_preset === "custom" ? { primary: input.theme_primary.toUpperCase(), accent: input.theme_accent.toUpperCase() } : {}) },
    broker_name: t(input.broker_name, 120),
    agency_name: t(input.agency_name, 120),
    creci: t(input.creci, 30),
    tagline: t(input.tagline, 160),
    about: t(input.about, 3000),
    whatsapp: t(input.whatsapp, 30),
    whatsapp_message: t(input.whatsapp_message, 300),
    contact_phone: t(input.contact_phone, 30),
    contact_email: t(input.contact_email, 254),
    address: t(input.address, 250),
    social: cleanSocial(input.social),
    settings: {
      ...((current.settings as object) ?? {}), layout: input.layout, header: input.header === "light" ? "light" : "bar", tone: input.tone === "dark" ? "dark" : "light",
      blocks: input.layout === "livre" ? blocks : [], photo_cutout: input.photo_cutout === true && Boolean(input.broker_photo_path),
      stats: { years: input.stat_years.trim().slice(0, 14), deals: input.stat_deals.trim().slice(0, 14) },
    },
    logo_path: input.logo_path || null,
    broker_photo_path: input.broker_photo_path || null,
    hero_image_path: input.hero_image_path || null,
  }).eq("id", siteId);
  if (error) return { ok: false, error: error.code === "23505" ? "Esse endereço já está em uso." : "Não foi possível salvar. Tente novamente." };
  revalidatePath("/app/site");
  return { ok: true };
}

export async function setSitePublished(siteId: string, publish: boolean): Promise<{ ok: boolean; error?: string }> {
  await getWorkspace();
  const supabase = await createClient();
  if (publish) {
    const { data: s } = await supabase.from("sites").select("broker_name, creci, whatsapp, contact_phone, contact_email").eq("id", siteId).maybeSingle();
    if (!s) return { ok: false, error: "Site não encontrado." };
    const missing: string[] = [];
    if (!s.broker_name) missing.push("nome do corretor");
    if (!s.creci) missing.push("CRECI");
    if (!s.whatsapp && !s.contact_phone && !s.contact_email) missing.push("um meio de contato");
    if (missing.length) return { ok: false, error: `Para publicar, preencha e salve: ${missing.join(", ")}.` };
  }
  const { error } = await supabase.from("sites").update({ is_published: publish, published_at: publish ? new Date().toISOString() : null }).eq("id", siteId);
  if (error) return { ok: false, error: "Não foi possível alterar a publicação." };
  revalidatePath("/app/site");
  return { ok: true };
}
