import Link from "next/link";
import { purposes } from "@/lib/properties";
import { propertyImageUrl, type PublicProperty } from "@/lib/site-shared";
import { formatBRLTile } from "@/lib/utils";
import { BuildingIcon } from "../icons";
import { SpecIcons } from "./spec-icons";

export function priceLabel(p: Pick<PublicProperty, "purpose" | "sale_price" | "rent_price">) {
  const parts: string[] = [];
  if (p.purpose !== "rent" && p.sale_price) parts.push(formatBRLTile(Number(p.sale_price)));
  if (p.purpose !== "sale" && p.rent_price) parts.push(`${formatBRLTile(Number(p.rent_price))} por mês`);
  return parts.join(" ou ") || "Consulte o valor";
}

/** Cartão do imóvel: foto grande, preço primeiro. O cartão inteiro abre o anúncio. */
export function PropertyCard({ p, base, as: H = "h3" }: { p: PublicProperty; base: string; as?: "h2" | "h3" }) {
  const img = propertyImageUrl(p.cover_path), place = [p.neighborhood, p.city].filter(Boolean).join(", ");
  return (
    <article className="zoom-img group relative">
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-alt">
        {img
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={img} alt={`Foto de ${p.title}`} loading="lazy" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-muted"><BuildingIcon size={34} /></span>}
        <span className="absolute left-3 top-3 rounded-xl bg-[rgba(8,13,20,.72)] px-3 py-1.5 text-sm font-semibold leading-none text-white backdrop-blur-md">{purposes[p.purpose]}</span>
      </div>
      <p className="mt-3.5 text-[1.375rem] font-semibold leading-7 tracking-[-0.03em]">{priceLabel(p)}</p>
      <H className="mt-0.5 line-clamp-2 text-base !font-semibold leading-6 !tracking-[-0.012em]"><Link href={`${base}/imovel/${p.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-[var(--st)] group-hover:underline-offset-4">{p.title}</Link></H>
      {place && <p className="text-[0.9375rem] text-tx2">{place}</p>}
      <SpecIcons p={p} className="mt-2 text-[0.9375rem] text-tx2" />
    </article>
  );
}
