import { cache } from "react";
import { headers } from "next/headers";
import { createPublicClient } from "@/lib/supabase/public";

export const themes = {
  ouro: { label: "Ouro e preto", primary: "#0C0D0E", accent: "#B58B43", accentText: "#8A6420" },
  azul: { label: "Azul clássico", primary: "#0B3D91", accent: "#F5A524", accentText: "#0B3D91" },
  verde: { label: "Verde floresta", primary: "#14532D", accent: "#B58B43", accentText: "#14532D" },
  vinho: { label: "Vinho", primary: "#7F1D1D", accent: "#B58B43", accentText: "#7F1D1D" },
  grafite: { label: "Grafite e turquesa", primary: "#1F2937", accent: "#2DD4BF", accentText: "#0F766E" },
} as const;
export type ThemeKey = keyof typeof themes;

export type Site = {
  id: string; organization_id: string; slug: string; title: string; tagline: string | null;
  broker_name: string | null; agency_name: string | null; creci: string | null; about: string | null;
  logo_path: string | null; broker_photo_path: string | null; hero_image_path: string | null;
  theme: Record<string, string> | null; contact_email: string | null; contact_phone: string | null;
  whatsapp: string | null; whatsapp_message: string | null; address: string | null;
  social: Record<string, string> | null; settings: Record<string, unknown> | null; is_published: boolean;
};

export function themeOf(site: Pick<Site, "theme">) {
  const key = (site.theme?.preset as ThemeKey) in themes ? (site.theme!.preset as ThemeKey) : "ouro";
  return { key, ...themes[key] };
}

export const siteAssetUrl = (path: string | null | undefined) =>
  path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/site-assets/${path}` : null;
export const propertyImageUrl = (path: string | null | undefined) =>
  path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/property-images/${path}` : null;

/** Carrega o site publicado pelo slug (uma vez por requisição). */
export const getPublicSite = cache(async (slug: string): Promise<Site | null> => {
  const { data } = await createPublicClient().from("sites").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
  return (data as Site | null) ?? null;
});

/** Base dos links: "/s/slug" no endereço da plataforma; "" quando o site responde no próprio domínio. */
export async function siteBase(slug: string): Promise<string> {
  const h = await headers();
  return h.get("x-site-base") ?? `/s/${slug}`;
}

export function whatsappDigits(v: string | null | undefined): string | null {
  const d = (v ?? "").replace(/\D/g, "");
  if (d.length < 10) return null;
  return d.startsWith("55") && d.length >= 12 ? d : `55${d}`;
}

export function whatsappLink(site: Pick<Site, "whatsapp" | "whatsapp_message">, extra?: string): string | null {
  const n = whatsappDigits(site.whatsapp);
  if (!n) return null;
  const msg = [site.whatsapp_message?.trim() || "Olá! Vim pelo seu site e gostaria de mais informações.", extra].filter(Boolean).join(" ");
  return `https://wa.me/${n}?text=${encodeURIComponent(msg)}`;
}

export type PublicProperty = {
  id: string; code: string; slug: string; title: string; description: string | null;
  property_type: string; purpose: string; sale_price: number | null; rent_price: number | null;
  condo_fee: number | null; iptu: number | null; total_area: number | null; built_area: number | null;
  bedrooms: number; suites: number; bathrooms: number; parking_spaces: number;
  state: string | null; city: string | null; neighborhood: string | null;
  street: string | null; number: string | null; complement: string | null; show_exact_address: boolean;
  latitude: number | null; longitude: number | null; video_url: string | null; is_featured: boolean;
  published_at: string | null; cover_path: string | null;
};
