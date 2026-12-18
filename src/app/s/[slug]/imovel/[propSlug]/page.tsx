import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicSite, propertyImageUrl, siteBase, themeOf, whatsappLink } from "@/lib/site";
import { getPublicProperty } from "@/lib/site-queries";
import { propertyTypes, purposes, youtubeId } from "@/lib/properties";
import { formatBRL } from "@/lib/utils";
import { SpecIcons } from "@/components/site/spec-icons";
import { getSiteUrl } from "@/lib/site-url";
import { priceLabel } from "@/components/site/property-card";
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
    title: `${p.title} — ${priceLabel(p)}`,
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
  const t = themeOf(site);
  const url = `${getSiteUrl()}${base}/imovel/${p.slug}`;
  const wa = whatsappLink(site, `Tenho interesse no imóvel ${p.code} (${p.title}): ${url}`);
  const yt = youtubeId(p.video_url);

  const address = p.show_exact_address
    ? [p.street, p.number, p.complement].filter(Boolean).join(", ")
    : "";
  const place = [address, p.neighborhood, [p.city, p.state].filter(Boolean).join(" - ")].filter(Boolean).join(" · ");

  const specs: [string, string][] = [
    ["Tipo", propertyTypes[p.property_type]],
    ["Finalidade", purposes[p.purpose]],
    ...(p.bedrooms ? [["Quartos", String(p.bedrooms)] as [string, string]] : []),
    ...(p.suites ? [["Suítes", String(p.suites)] as [string, string]] : []),
    ...(p.bathrooms ? [["Banheiros", String(p.bathrooms)] as [string, string]] : []),
    ...(p.parking_spaces ? [["Vagas", String(p.parking_spaces)] as [string, string]] : []),
    ...(p.total_area ? [["Área total", `${Number(p.total_area)} m²`] as [string, string]] : []),
    ...(p.built_area ? [["Área construída", `${Number(p.built_area)} m²`] as [string, string]] : []),
    ...(p.condo_fee ? [["Condomínio", formatBRL(Number(p.condo_fee))] as [string, string]] : []),
    ...(p.iptu ? [["IPTU (ano)", formatBRL(Number(p.iptu))] as [string, string]] : []),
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

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Você está em" className="mb-4 text-sm text-slate-700">
        <Link href={base || "/"} className="underline">Início</Link> / <Link href={`${base}/imoveis`} className="underline">Imóveis</Link> / <span>{p.code}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-10">
          <Gallery title={p.title} images={images.map((im, k) => ({ id: im.id, url: propertyImageUrl(im.storage_path)!, alt: im.alt_text || `${p.title} — foto ${k + 1}` }))} />

          <section aria-labelledby="sobre-imovel">
            <p className="text-sm uppercase tracking-wider text-slate-700">{propertyTypes[p.property_type]} · {p.code}</p>
            <h1 className="mt-1 font-display text-3xl font-semibold md:text-4xl">{p.title}</h1>
            <p className="mt-2 text-slate-800">{place}</p>
            <SpecIcons p={p} size={20} className="mt-3 text-slate-800" />
            <h2 id="sobre-imovel" className="sr-only">Sobre o imóvel</h2>
            {p.description && <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-slate-800">{p.description}</p>}
          </section>

          <section aria-labelledby="detalhes">
            <h2 id="detalhes" className="mb-4 font-display text-2xl font-semibold">Detalhes</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              {specs.map(([k, v]) => (<div key={k}><dt className="text-sm text-slate-700">{k}</dt><dd className="font-semibold">{v}</dd></div>))}
            </dl>
          </section>

          {features.length > 0 && (
            <section aria-labelledby="carac">
              <h2 id="carac" className="mb-4 font-display text-2xl font-semibold">Características</h2>
              <ul className="flex flex-wrap gap-2">{features.map((f) => <li key={f} className="rounded-full bg-slate-100 px-4 py-1.5 text-sm">{f}</li>)}</ul>
            </section>
          )}

          {yt && (
            <section aria-labelledby="video">
              <h2 id="video" className="mb-4 font-display text-2xl font-semibold">Vídeo</h2>
              <YouTubeEmbed videoId={yt} title={`Vídeo do imóvel: ${p.title}`} />
            </section>
          )}

          {p.latitude != null && p.longitude != null && (
            <section aria-labelledby="local">
              <h2 id="local" className="mb-4 font-display text-2xl font-semibold">Localização</h2>
              <PropertyMap lat={p.latitude} lon={p.longitude} exact={p.show_exact_address} label={p.title} />
            </section>
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start" aria-label="Valores e contato">
          <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-700">{purposes[p.purpose]}</p>
            <p className="mt-1 font-display text-3xl font-semibold" style={{ color: t.accentText }}>{priceLabel(p)}</p>
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-5 block rounded-full bg-[var(--sa)] px-6 py-3.5 text-center font-semibold text-[var(--sa-fg)]">Conversar no WhatsApp<span className="sr-only"> (abre em nova aba)</span></a>}
          </div>
          <LeadForm slug={slug} base={base} propertyId={p.id} propertyCode={p.code} title="Quero saber mais" />
        </aside>
      </div>
    </div>
  );
}
