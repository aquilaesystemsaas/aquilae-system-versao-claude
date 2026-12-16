import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicSite, siteBase } from "@/lib/site";
import { PAGE_SIZE, searchProperties, type Filters } from "@/lib/site-queries";
import { PropertyCard } from "@/components/site/property-card";
import { SearchForm } from "@/components/site/search-form";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const site = await getPublicSite(slug);
  return { title: `Imóveis — ${site?.agency_name || site?.broker_name || site?.title || ""}`, description: "Veja todos os imóveis disponíveis e filtre por tipo, local e quartos." };
}

export default async function ListPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Filters> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const site = await getPublicSite(slug);
  if (!site) notFound();
  const base = await siteBase(slug);
  const { items, total, page } = await searchProperties(site.organization_id, sp);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qs = (p: number) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (v && k !== "pagina") u.set(k, String(v));
    if (p > 1) u.set("pagina", String(p));
    const s = u.toString();
    return `${base}/imoveis${s ? `?${s}` : ""}`;
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="font-display text-3xl font-semibold md:text-4xl">Imóveis</h1>
      <div className="mt-6"><SearchForm action={`${base}/imoveis`} values={sp as Record<string, string>} /></div>
      <p className="mt-8 text-stone-700" aria-live="polite">{total === 0 ? "Nenhum imóvel encontrado." : `${total} ${total === 1 ? "imóvel encontrado" : "imóveis encontrados"}`}</p>
      {total === 0 && <p className="mt-2"><Link href={`${base}/imoveis`} className="font-semibold underline">Limpar filtros</Link></p>}
      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => <li key={p.id}><PropertyCard p={p} base={base} /></li>)}
      </ul>
      {pages > 1 && (
        <nav aria-label="Paginação" className="mt-10 flex items-center justify-center gap-4">
          {page > 1 && <Link href={qs(page - 1)} className="rounded-full px-5 py-2 font-semibold ring-1 ring-stone-400">Anterior</Link>}
          <span className="text-sm">Página {page} de {pages}</span>
          {page < pages && <Link href={qs(page + 1)} className="rounded-full px-5 py-2 font-semibold ring-1 ring-stone-400">Próxima</Link>}
        </nav>
      )}
    </div>
  );
}
