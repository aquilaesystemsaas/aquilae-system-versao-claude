import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicSite, propertyImageUrl, siteBase, whatsappLink } from "@/lib/site";
import { getPublicProperty, searchProperties } from "@/lib/site-queries";
import { propertyTypes, purposes, youtubeId } from "@/lib/properties";
import { formatBRLTile } from "@/lib/utils";
import { CheckIcon, ChevronLeftIcon, WhatsAppIcon } from "@/components/icons";
import { SpecIcons } from "@/components/site/spec-icons";
import { getSiteUrl } from "@/lib/site-url";
import { priceLabel, PropertyCard } from "@/components/site/property-card";
import { Gallery } from "@/components/site/gallery";
import { LeadForm } from "@/components/site/lead-form";
import { PropertyMap } from "@/components/site/property-map";
import { YouTubeEmbed } from "@/components/consent-embed";

export const revalidate = 60;
type Params = Promise<{ slug: string; propSlug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, propSlug } = await params;
  const site = await getPublicSite(slug);
  const data = site ? await getPublicProperty(site.organization_id, propSlug) : null;
  if (!site || !data) return { title: "Imóvel não encontrado", robots: { index: false } };
  const p = data.property;
  const desc = (p.description || `${propertyTypes[p.property_type]} ${purposes[p.purpose].toLowerCase()} em ${p.neighborhood ?? p.city ?? ""}`).replace(/\s+/g, " ").slice(0, 160);
  const img = propertyImageUrl(p.cover_path);
  return {
    title: { absolute: `${p.title} | ${priceLabel(p)}` },
    description: desc,
    openGraph: { title: p.title, description: desc, type: "website", locale: "pt_BR", ...(img ? { images: [img] } : {}) },
  };
}

export default async function PropertyPage({ params }: { params: Params }) {
  const { slug, propSlug } = await params;
  const site = await getPublicSite(slug);
  if (!site) notFound();
  const data = await getPublicProperty(site.organization_id, propSlug);
  if (!data) notFound();
  const { property: p, images, features } = data;
  const base = await siteBase(slug);
  const url = `${getSiteUrl()}${base}/imovel/${p.slug}`;
  const wa = whatsappLink(site, `Tenho interesse no imóvel ${p.code} (${p.title}): ${url}`);
  const yt = youtubeId(p.video_url);

  const address = p.show_exact_address
    ? [p.street, p.number, p.complement].filter(Boolean).join(", ")
    : "";
  const place = [address, p.neighborhood, [p.city, p.state].filter(Boolean).join(", ")].filter(Boolean).join(", ");

  const specs: [string, string][] = [
    ["Tipo", propertyTypes[p.property_type]],
    ["Para", purposes[p.purpose]],
    ...(p.suites ? [["Suítes", String(p.suites)] as [string, string]] : []),
    ...(p.total_area ? [["Área total", `${Number(p.total_area).toLocaleString("pt-BR")} m²`] as [string, string]] : []),
    ...(p.built_area ? [["Área construída", `${Number(p.built_area).toLocaleString("pt-BR")} m²`] as [string, string]] : []),
    ["Código", p.code],
  ];

  const price = p.purpose !== "rent" ? p.sale_price : p.rent_price;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.title,
    url,
    description: p.description ?? undefined,
    image: images.slice(0, 6).map((i) => propertyImageUrl(i.storage_path)),
    datePosted: p.published_at ?? undefined,
    ...(price ? { offers: { "@type": "Offer", price: Number(price), priceCurrency: "BRL" } } : {}),
    about: { "@type": "Residence", address: { "@type": "PostalAddress", addressLocality: p.city, addressRegion: p.state, addressCountry: "BR", ...(address ? { streetAddress: address } : {}) } },
  };

  const label = priceLabel(p), others = (await searchProperties(site.organization_id, { finalidade: p.purpose === "both" ? undefined : p.purpose })).items.filter((x) => x.id !== p.id).slice(0, 3);
  const extra = [p.condo_fee ? `Condomínio ${formatBRLTile(Number(p.condo_fee))}` : null, p.iptu ? `IPTU ${formatBRLTile(Number(p.iptu))} por ano` : null].filter(Boolean).join(", ");
  const talk = <><WhatsAppIcon size={20} />Falar sobre este imóvel<span className="sr-only"> no WhatsApp (abre em nova aba)</span></>;
  const head = <><p className="num text-[2rem] font-semibold leading-10 tracking-[-0.045em]">{label}</p>{extra && <p className="mt-0.5 text-[0.9375rem] text-tx2">{extra}</p>}</>;

  return (
    <div className="mx-auto max-w-[72rem] pb-14 lg:px-6 lg:pt-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Você está em" className="hidden pb-3 text-[0.9375rem] lg:block"><Link href={`${base}/imoveis`} className="inline-flex min-h-10 items-center gap-1 font-semibold text-tx2 hover:text-tx"><ChevronLeftIcon size={18} />Todos os imóveis</Link></nav>
      <Gallery title={p.title} images={images.map((im, k) => ({ id: im.id, url: propertyImageUrl(im.storage_path)!, alt: im.alt_text || `${p.title}, foto ${k + 1}` }))} />

      <div className="grid gap-10 px-5 pt-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14 lg:px-0 lg:pt-9">
        <div className="min-w-0">
          <section aria-labelledby="titulo">
            <div className="mb-3 lg:hidden">{head}</div>
            <h1 id="titulo" className="text-[1.5rem] leading-[1.875rem] md:text-[2.25rem] md:leading-[2.625rem]">{p.title}</h1>
            <p className="mt-1.5 text-tx2">{place}</p>
            <SpecIcons p={p} size={21} full className="mt-4 !gap-x-5" />
            {p.description && <p className="mt-6 max-w-[42rem] whitespace-pre-line text-lg leading-8 text-tx2">{p.description}</p>}
          </section>

          <section aria-labelledby="detalhes" className="mt-10 border-t border-line pt-8">
            <h2 id="detalhes" className="text-[1.375rem] leading-7">Detalhes</h2>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">{specs.map(([k, v]) => <div key={k}><dt className="text-[0.9375rem] text-tx2">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
          </section>

          {features.length > 0 && (
            <section aria-labelledby="carac" className="mt-10 border-t border-line pt-8">
              <h2 id="carac" className="text-[1.375rem] leading-7">O que tem</h2>
              <ul className="mt-4 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">{features.map((f) => <li key={f} className="flex items-start gap-2.5"><CheckIcon size={20} strokeWidth={2.1} className="mt-0.5 flex-none text-[color:var(--st)]" />{f}</li>)}</ul>
            </section>
          )}
          {yt && <section aria-labelledby="video" className="mt-10 border-t border-line pt-8"><h2 id="video" className="mb-4 text-[1.375rem] leading-7">Vídeo</h2><YouTubeEmbed videoId={yt} title={`Vídeo do imóvel: ${p.title}`} /></section>}
          {p.latitude != null && p.longitude != null && <section aria-labelledby="local" className="mt-10 border-t border-line pt-8"><h2 id="local" className="mb-4 text-[1.375rem] leading-7">Onde fica</h2><PropertyMap lat={p.latitude} lon={p.longitude} exact={p.show_exact_address} label={p.title} /></section>}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start" aria-label="Valores e contato">
          <div className="hidden lg:block">{head}{wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn st-btn mt-5 w-full">{talk}</a>}</div>
          <LeadForm slug={slug} base={base} propertyId={p.id} propertyCode={p.code} title="Quero saber mais" />
        </aside>
      </div>

      {others.length > 0 && <section aria-labelledby="outros" className="mt-14 px-5 lg:px-0"><h2 id="outros" className="st-h2 mb-6">Veja também</h2><ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">{others.map((x) => <li key={x.id}><PropertyCard p={x} base={base} /></li>)}</ul></section>}

      {wa && <div className="buybar"><p className="num min-w-0 text-[1.1875rem] font-semibold leading-6 tracking-[-0.03em]">{label.split(" ou ").map((t, i) => <span key={t} className={i ? "block text-sm font-medium leading-5 tracking-normal text-tx2" : "block"}>{i ? `ou ${t}` : t}</span>)}</p><a href={wa} target="_blank" rel="noopener noreferrer" className="btn st-btn flex-none"><WhatsAppIcon size={20} />Falar<span className="sr-only"> sobre este imóvel no WhatsApp (abre em nova aba)</span></a></div>}
    </div>
  );
}
