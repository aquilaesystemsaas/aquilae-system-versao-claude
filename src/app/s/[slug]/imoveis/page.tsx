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
  return { title: { absolute: `Imóveis | ${site?.agency_name || site?.broker_name || site?.title || ""}` }, description: "Veja todos os imóveis disponíveis e filtre por tipo, local e quartos." };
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

  const filtered = Object.entries(sp).some(([k, v]) => v && k !== "pagina" && k !== "ordem");
  return (
    <div className="mx-auto max-w-[72rem] px-5 pb-16 pt-7 md:px-6 md:pt-12">
      <h1 className="text-[2rem] leading-[2.375rem] md:text-[2.75rem] md:leading-[3rem]">Imóveis</h1>
      <SearchForm key={JSON.stringify(sp)} action={`${base}/imoveis`} values={sp as Record<string, string>} auto className="mt-5" />
      <p className="mt-6 flex min-h-11 flex-wrap items-center justify-between gap-x-4 text-tx2" aria-live="polite"><span>{total === 0 ? "Nenhum imóvel encontrado" : `${total} ${total === 1 ? "imóvel" : "imóveis"}`}</span>{filtered && <Link href={`${base}/imoveis`} className="font-semibold text-tx underline underline-offset-4">Limpar filtros</Link>}</p>
      {total === 0 && <p className="mt-2 rounded-3xl bg-soft px-6 py-12 text-center text-tx2">{filtered ? "Tente outro bairro ou menos filtros." : "Em breve, novos imóveis por aqui."}</p>}
      <ul className="mt-4 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">{items.map((p) => <li key={p.id}><PropertyCard p={p} base={base} as="h2" /></li>)}</ul>
      {pages > 1 && (
        <nav aria-label="Páginas" className="mt-12 flex items-center justify-between gap-4">
          {page > 1 ? <Link href={qs(page - 1)} className="btn btn-line">Anterior</Link> : <span />}
          <span className="num text-tx2">{page} de {pages}</span>
          {page < pages ? <Link href={qs(page + 1)} className="btn btn-line">Próxima</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
