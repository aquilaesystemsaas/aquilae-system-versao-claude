/** Layouts do site público: 3 modelos prontos + "livre" (o corretor escolhe e ordena os blocos). */
export type LayoutKey = "aquilae" | "classico" | "moderno" | "vitrine" | "livre";
export type Tone = "dark" | "light";
export type BlockType = "hero" | "destaques" | "recentes" | "sobre" | "depoimentos" | "contato" | "cta_whatsapp" | "texto" | "vender";
export type HeroStyle = "full" | "split" | "compact" | "aquilae";
export type HeaderStyle = "bar" | "light";

export type Block = {
  id: string;
  type: BlockType;
  visible: boolean;
  title?: string;
  text?: string;
  button?: string;
  style?: HeroStyle;
  count?: number; // quantidade de imóveis
  cols?: 2 | 3 | 4;
};

export const blockLabels: Record<BlockType, string> = {
  hero: "Banner com busca",
  destaques: "Imóveis em destaque",
  recentes: "Imóveis recentes",
  sobre: "Sobre o corretor",
  depoimentos: "Depoimentos de clientes",
  contato: "Formulário de contato",
  cta_whatsapp: "Chamada para o WhatsApp",
  texto: "Texto livre",
  vender: "Quero vender meu imóvel (captação)",
};

export const layoutInfo: Record<LayoutKey, { label: string; desc: string }> = {
  aquilae: { label: "Aquilae", desc: "O visual da casa: topo preto e dourado com sua foto em destaque, busca sobreposta e fundo creme (pode trocar para escuro)." },
  classico: { label: "Clássico", desc: "Topo colorido e grande, imóveis em grade de 3 colunas. Elegante e tradicional." },
  moderno: { label: "Moderno", desc: "Fundo claro, muito espaço e foto grande ao lado do título. Limpo e sofisticado." },
  vitrine: { label: "Vitrine", desc: "Busca e imóveis logo na primeira tela. Ideal para quem tem muitos imóveis." },
  livre: { label: "Livre", desc: "Você escolhe quais blocos aparecem e a ordem, do jeito que quiser." },
};

const vender: Block = { id: "vender", type: "vender", visible: true };

export const layoutDefaults: Record<Exclude<LayoutKey, "livre">, { header: HeaderStyle; tone: Tone; blocks: Block[] }> = {
  aquilae: {
    header: "bar", tone: "light",
    blocks: [
      { id: "hero", type: "hero", visible: true, style: "aquilae" },
      { id: "destaques", type: "destaques", visible: true, count: 6, cols: 3 },
      { id: "sobre", type: "sobre", visible: true },
      { id: "depoimentos", type: "depoimentos", visible: true },
      { ...vender },
      { id: "contato", type: "contato", visible: true },
    ],
  },
  classico: {
    tone: "light",
    header: "bar",
    blocks: [
      { id: "hero", type: "hero", visible: true, style: "full" },
      { id: "destaques", type: "destaques", visible: true, count: 6, cols: 3 },
      { id: "sobre", type: "sobre", visible: true },
      { id: "depoimentos", type: "depoimentos", visible: true },
      { ...vender },
      { id: "contato", type: "contato", visible: true },
    ],
  },
  moderno: {
    tone: "light",
    header: "light",
    blocks: [
      { id: "hero", type: "hero", visible: true, style: "split" },
      { id: "destaques", type: "destaques", visible: true, count: 4, cols: 2 },
      { id: "cta", type: "cta_whatsapp", visible: true },
      { id: "sobre", type: "sobre", visible: true },
      { id: "depoimentos", type: "depoimentos", visible: true },
      { ...vender },
      { id: "contato", type: "contato", visible: true },
    ],
  },
  vitrine: {
    tone: "light",
    header: "bar",
    blocks: [
      { id: "hero", type: "hero", visible: true, style: "compact" },
      { id: "recentes", type: "recentes", visible: true, count: 8, cols: 4 },
      { id: "sobre", type: "sobre", visible: true },
      { ...vender },
      { id: "contato", type: "contato", visible: true },
    ],
  },
};

const TYPES = Object.keys(blockLabels) as BlockType[];
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : undefined) || undefined;

/** Limpa blocos vindos do navegador: só tipos conhecidos, textos limitados. */
export function sanitizeBlocks(input: unknown): Block[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const out: Block[] = [];
  for (const raw of input.slice(0, 20)) {
    const b = raw as Partial<Block>;
    if (!b || !TYPES.includes(b.type as BlockType)) continue;
    let id = typeof b.id === "string" && /^[a-zA-Z0-9-]{1,40}$/.test(b.id) ? b.id : "";
    if (!id || seen.has(id)) id = `${b.type}-${out.length}-${Math.random().toString(36).slice(2, 6)}`;
    seen.add(id);
    out.push({
      id, type: b.type as BlockType, visible: b.visible !== false,
      title: str(b.title, 120), text: str(b.text, 1500), button: str(b.button, 40),
      style: (["full", "split", "compact", "aquilae"] as const).includes(b.style as HeroStyle) ? b.style : undefined,
      count: Number.isFinite(b.count) ? Math.min(12, Math.max(2, Math.round(b.count as number))) : undefined,
      cols: ([2, 3, 4] as const).includes(b.cols as 2 | 3 | 4) ? b.cols : undefined,
    });
  }
  return out;
}

export function layoutOf(settings: Record<string, unknown> | null | undefined): { layout: LayoutKey; header: HeaderStyle; tone: Tone; blocks: Block[] } {
  const s = settings ?? {};
  const key = (["aquilae", "classico", "moderno", "vitrine", "livre"] as const).includes(s.layout as LayoutKey) ? (s.layout as LayoutKey) : "aquilae";
  if (key !== "livre") return { layout: key, ...layoutDefaults[key], tone: s.tone === "dark" || s.tone === "light" ? s.tone : layoutDefaults[key].tone };
  const blocks = sanitizeBlocks(s.blocks);
  return {
    layout: key,
    header: s.header === "light" ? "light" : "bar",
    tone: s.tone === "dark" ? "dark" : "light",
    blocks: blocks.length ? blocks : layoutDefaults.aquilae.blocks,
  };
}

export function newBlock(type: BlockType): Block {
  const id = `${type}-${Math.random().toString(36).slice(2, 8)}`;
  const base: Block = { id, type, visible: true };
  if (type === "hero") return { ...base, style: "full" };
  if (type === "vender") return { ...base, title: "Quer vender seu imóvel? *Descubra quanto ele vale.*" };
  if (type === "destaques") return { ...base, count: 6, cols: 3 };
  if (type === "recentes") return { ...base, count: 6, cols: 3 };
  if (type === "texto") return { ...base, title: "Título do bloco", text: "Escreva aqui o seu texto." };
  if (type === "cta_whatsapp") return { ...base, title: "Quer conversar sobre um imóvel?", button: "Chamar no WhatsApp" };
  return base;
}
