import type { Tone } from "@/components/tag";

export const propertyTypes: Record<string, string> = {
  house: "Casa",
  apartment: "Apartamento",
  penthouse: "Cobertura",
  studio: "Studio / Kitnet",
  townhouse: "Sobrado / Condomínio",
  land: "Terreno",
  commercial_room: "Sala comercial",
  store: "Loja / Ponto comercial",
  warehouse: "Galpão",
  farm: "Chácara / Fazenda",
  other: "Outro",
};

export const purposes: Record<string, string> = { sale: "Venda", rent: "Aluguel", both: "Venda e aluguel" };

export const statuses: Record<string, { label: string; tone: Tone }> = {
  draft: { label: "Rascunho", tone: "gray" },
  published: { label: "Publicado", tone: "green" },
  hidden: { label: "Oculto", tone: "amber" },
  sold: { label: "Vendido", tone: "gold" },
  rented: { label: "Alugado", tone: "blue" },
  archived: { label: "Arquivado", tone: "gray" },
};

export type PropertyInput = {
  title: string;
  property_type: string;
  purpose: string;
  sale_price: string;
  rent_price: string;
  condo_fee: string;
  iptu: string;
  total_area: string;
  built_area: string;
  bedrooms: string;
  suites: string;
  bathrooms: string;
  parking_spaces: string;
  zip_code: string;
  state: string;
  city: string;
  neighborhood: string;
  street: string;
  number: string;
  complement: string;
  show_exact_address: boolean;
  description: string;
  video_url: string;
  is_featured: boolean;
  feature_ids: string[];
  images_rights: boolean;
};

export const emptyProperty: PropertyInput = {
  title: "", property_type: "apartment", purpose: "sale", sale_price: "", rent_price: "", condo_fee: "", iptu: "",
  total_area: "", built_area: "", bedrooms: "", suites: "", bathrooms: "", parking_spaces: "",
  zip_code: "", state: "", city: "", neighborhood: "", street: "", number: "", complement: "",
  show_exact_address: false, description: "", video_url: "", is_featured: false, feature_ids: [], images_rights: false,
};

/** etapas do cadastro, na ordem (usadas em ?etapa=) */
export const stepKeys = ["basico", "detalhes", "endereco", "descricao", "fotos"];

/** "1.250.000,50" ou "1250000.5" → número (ou null). */
export function parseNumber(v: string | number | null | undefined): number | null {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "number") return v;
  const s = v.trim().replace(/[R$\s]/g, "");
  const normalized = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : /^\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, "") : s;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

export function slugify(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}

export function youtubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return m ? m[1] : null;
}

export function imageUrl(path: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/property-images/${path}`;
}

type ScoreInput = Partial<Record<keyof PropertyInput, unknown>> & { photos?: number; features?: number };

/** Nota de completude (0–100) e dicas do que falta para o anúncio ficar melhor. */
export function completeness(p: ScoreInput): { score: number; tips: string[] } {
  const filled = (k: keyof PropertyInput) => p[k] !== null && p[k] !== undefined && String(p[k]).trim() !== "" && String(p[k]) !== "0";
  const checks: [boolean, number, string][] = [
    [filled("title"), 8, "Dê um título ao imóvel"],
    [filled("sale_price") || filled("rent_price"), 14, "Informe o valor"],
    [filled("total_area") || filled("built_area"), 8, "Informe a metragem"],
    [p.property_type === "land" || filled("bedrooms"), 6, "Informe o número de quartos"],
    [p.property_type === "land" || filled("bathrooms"), 4, "Informe o número de banheiros"],
    [filled("city") && filled("neighborhood"), 12, "Preencha cidade e bairro"],
    [String(p.description ?? "").trim().length >= 120, 14, "Escreva uma descrição com pelo menos 120 caracteres"],
    [(p.photos ?? 0) >= 1, 10, "Adicione ao menos uma foto"],
    [(p.photos ?? 0) >= 8, 12, "Chegue a 8 fotos ou mais"],
    [(p.features ?? 0) >= 4, 8, "Marque ao menos 4 características"],
    [filled("video_url"), 4, "Adicione um vídeo do YouTube"],
  ];
  const score = checks.reduce((a, [ok, w]) => a + (ok ? w : 0), 0);
  return { score, tips: checks.filter(([ok]) => !ok).map(([, , t]) => t) };
}

/** O que é obrigatório para poder publicar. */
export function publishBlockers(p: ScoreInput): string[] {
  const out: string[] = [];
  if (!p.title || String(p.title).trim().length < 3) out.push("título");
  const wantsSale = p.purpose === "sale" || p.purpose === "both";
  const wantsRent = p.purpose === "rent" || p.purpose === "both";
  if (wantsSale && !parseNumber(p.sale_price as string)) out.push("valor de venda");
  if (wantsRent && !parseNumber(p.rent_price as string)) out.push("valor de aluguel");
  if (!p.city) out.push("cidade");
  if ((p.photos ?? 0) < 1) out.push("ao menos 1 foto");
  if (!p.images_rights) out.push("declaração de direito de uso das imagens");
  return out;
}
