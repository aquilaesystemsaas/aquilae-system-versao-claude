import { AreaIcon, BathIcon, BedIcon, CarIcon } from "@/components/icons";

type P = { bedrooms?: number | null; bathrooms?: number | null; parking_spaces?: number | null; total_area?: number | string | null };

/** Características principais do imóvel, com ícone. Em `full`, o nome aparece junto do número. */
export function SpecIcons({ p, size = 18, className = "", full = false }: { p: P; size?: number; className?: string; full?: boolean }) {
  const items = [
    p.bedrooms ? { Icon: BedIcon, text: `${p.bedrooms}`, label: p.bedrooms === 1 ? "quarto" : "quartos" } : null,
    p.bathrooms ? { Icon: BathIcon, text: `${p.bathrooms}`, label: p.bathrooms === 1 ? "banheiro" : "banheiros" } : null,
    p.parking_spaces ? { Icon: CarIcon, text: `${p.parking_spaces}`, label: p.parking_spaces === 1 ? "vaga" : "vagas" } : null,
    p.total_area ? { Icon: AreaIcon, text: `${Number(p.total_area).toLocaleString("pt-BR")} m²`, label: "de área" } : null,
  ].filter(Boolean) as { Icon: typeof BedIcon; text: string; label: string }[];
  if (items.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-1.5 ${className}`}>
      {items.map((i) => <li key={i.label} className="flex items-center gap-1.5"><i.Icon size={size} className="flex-none opacity-80" /><span className="num font-semibold">{i.text}</span><span className={full && i.label !== "de área" ? "" : "sr-only"}> {i.label}</span></li>)}
    </ul>
  );
}
