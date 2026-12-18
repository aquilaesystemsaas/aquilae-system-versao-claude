import { HEX, readableOnWhite, textOn } from "./color";

export const themes = {
  aco: { label: "Grafite e dourado frio", primary: "#0F1318", accent: "#C5BC8E", accentText: "#6B6535" },
  ouro: { label: "Ouro e preto", primary: "#131314", accent: "#BF9F6E", accentText: "#7A5E33" },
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
  const th = site.theme ?? {};
  let primary: string, accent: string, accentText: string, key: string;
  if (th.preset === "custom" && HEX.test(th.primary ?? "") && HEX.test(th.accent ?? "")) {
    key = "custom"; primary = th.primary.toUpperCase(); accent = th.accent.toUpperCase();
    accentText = readableOnWhite(accent === primary ? primary : accent);
  } else {
    const k = (th.preset as ThemeKey) in themes ? (th.preset as ThemeKey) : "aco";
    key = k; ({ primary, accent, accentText } = themes[k]);
  }
  // textos sobre cada cor escolhidos automaticamente para garantir contraste
  return { key, primary, accent, accentText, primaryText: textOn(primary), accentOn: textOn(accent) };
}

export const siteAssetUrl = (path: string | null | undefined) =>
  path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/site-assets/${path}` : null;
export const propertyImageUrl = (path: string | null | undefined) =>
  path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/property-images/${path}` : null;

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

/** Opções extras do site guardadas em settings (foto recortada, números de apresentação). */
export function siteExtras(settings: Record<string, unknown> | null | undefined) {
  const s = settings ?? {};
  const t = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 14) : "");
  const st = (s.stats ?? {}) as Record<string, unknown>;
  return { photoCutout: s.photo_cutout === true, statYears: t(st.years), statDeals: t(st.deals) };
}

/** Destaque em itálico dourado: o trecho entre *asteriscos* vira <em>. */
export function emParts(text: string): { t: string; em: boolean }[] {
  return text.split(/(\*[^*]+\*)/g).filter(Boolean).map((p) => (p.startsWith("*") && p.endsWith("*") && p.length > 2 ? { t: p.slice(1, -1), em: true } : { t: p, em: false }));
}
