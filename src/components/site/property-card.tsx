import Link from "next/link";
import { formatBRL } from "@/lib/utils";
import { propertyTypes, purposes } from "@/lib/properties";
import { propertyImageUrl, type PublicProperty } from "@/lib/site-shared";

export function priceLabel(p: Pick<PublicProperty, "purpose" | "sale_price" | "rent_price">) {
  const parts: string[] = [];
  if (p.purpose !== "rent" && p.sale_price) parts.push(formatBRL(Number(p.sale_price)));
  if (p.purpose !== "sale" && p.rent_price) parts.push(`${formatBRL(Number(p.rent_price))}/mês`);
  return parts.join(" · ") || "Consulte";
}

export function PropertyCard({ p, base }: { p: PublicProperty; base: string }) {
  const img = propertyImageUrl(p.cover_path);
  const specs = [
    p.bedrooms ? `${p.bedrooms} ${p.bedrooms === 1 ? "quarto" : "quartos"}` : null,
    p.bathrooms ? `${p.bathrooms} ${p.bathrooms === 1 ? "banheiro" : "banheiros"}` : null,
    p.parking_spaces ? `${p.parking_spaces} ${p.parking_spaces === 1 ? "vaga" : "vagas"}` : null,
    p.total_area ? `${Number(p.total_area)} m²` : null,
  ].filter(Boolean);
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-black/10 bg-white transition-shadow focus-within:shadow-lg hover:shadow-lg active:scale-[0.99]">
      <div className="relative aspect-[4/3] bg-slate-100">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={`Foto principal: ${p.title}`} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : <div className="flex h-full items-center justify-center text-sm text-slate-600">Sem foto</div>}
        <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-bold uppercase tracking-wider text-ink">{purposes[p.purpose]}</span>
      </div>
      <div className="p-5">
        <p className="text-xs uppercase tracking-wider text-slate-600">{propertyTypes[p.property_type]} · {p.code}</p>
        <h3 className="mt-1 line-clamp-2 font-display text-2xl font-medium leading-snug">
          <Link href={`${base}/imovel/${p.slug}`} className="after:absolute after:inset-0">
            <span className="relative">{p.title}</span>
          </Link>
        </h3>
        <p className="mt-1 text-sm text-slate-700">{[p.neighborhood, p.city].filter(Boolean).join(", ")}</p>
        <p className="mt-3 font-display text-2xl font-semibold">{priceLabel(p)}</p>
        {specs.length > 0 && <p className="mt-2 text-sm text-slate-700">{specs.join(" · ")}</p>}
      </div>
    </article>
  );
}
