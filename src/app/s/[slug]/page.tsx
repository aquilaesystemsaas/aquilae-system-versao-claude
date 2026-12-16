import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicSite, propertyImageUrl, siteAssetUrl, siteBase, themeOf } from "@/lib/site";
import { createPublicClient } from "@/lib/supabase/public";
import { searchProperties } from "@/lib/site-queries";
import { PropertyCard } from "@/components/site/property-card";
import { SearchForm } from "@/components/site/search-form";
import { LeadForm } from "@/components/site/lead-form";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const site = await getPublicSite(slug);
  if (!site) return { title: "Site não encontrado", robots: { index: false } };
  const name = site.broker_name || site.title;
  const desc = site.tagline || `Imóveis à venda e para alugar com ${name}${site.creci ? ` — CRECI ${site.creci}` : ""}.`;
  const hero = siteAssetUrl(site.hero_image_path);
  return {
    title: { absolute: `${site.agency_name || name} — Imóveis` },
    description: desc,
    openGraph: { title: site.agency_name || name, description: desc, type: "website", locale: "pt_BR", ...(hero ? { images: [hero] } : {}) },
  };
}

export default async function SiteHome({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getPublicSite(slug);
  if (!site) notFound();
  const base = await siteBase(slug);
  const sb = createPublicClient();
  const t = themeOf(site);
  const name = site.broker_name || site.title;
  const hero = siteAssetUrl(site.hero_image_path);
  const photo = siteAssetUrl(site.broker_photo_path);

  const [featured, latest, { data: testimonials }] = await Promise.all([
    sb.from("public_properties").select("*").eq("organization_id", site.organization_id).eq("is_featured", true).order("published_at", { ascending: false }).limit(6),
    searchProperties(site.organization_id, {}),
    sb.from("site_testimonials").select("id, author_name, author_role, content").eq("site_id", site.id).order("position").limit(6),
  ]);
  const items = featured.data?.length ? featured.data : latest.items.slice(0, 6);

  return (
    <>
      <section className="relative bg-[var(--sp)] text-white">
        {hero && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        )}
        <div className="relative mx-auto max-w-6xl px-6 py-20 md:py-28">
          <h1 className="max-w-3xl font-display text-4xl font-semibold leading-tight md:text-6xl">{site.tagline || "Encontre o imóvel certo para você"}</h1>
          <p className="mt-4 max-w-xl text-lg text-white/90">{name}{site.creci ? ` · CRECI ${site.creci}` : ""}</p>
          <div className="mt-10"><SearchForm action={`${base}/imoveis`} /></div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16" aria-labelledby="destaques">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 id="destaques" className="font-display text-3xl font-semibold">{featured.data?.length ? "Imóveis em destaque" : "Imóveis recentes"}</h2>
          <Link href={`${base}/imoveis`} className="font-semibold underline" style={{ color: t.accentText }}>Ver todos</Link>
        </div>
        {items.length === 0 ? (
          <p className="rounded-2xl bg-stone-100 px-6 py-12 text-center text-stone-700">Em breve novos imóveis por aqui.</p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => <li key={p.id}><PropertyCard p={p as never} base={base} /></li>)}
          </ul>
        )}
      </section>

      <section id="sobre" className="bg-stone-50 py-16" aria-labelledby="sobre-t">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 md:grid-cols-[18rem_1fr]">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt={`Foto de ${name}`} className="aspect-[4/5] w-full rounded-2xl object-cover" />
          ) : <div className="hidden md:block" />}
          <div>
            <h2 id="sobre-t" className="font-display text-3xl font-semibold">Sobre {name}</h2>
            <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-stone-800">{site.about || "Atendimento personalizado do primeiro contato até a entrega das chaves."}</p>
            {site.creci && <p className="mt-4 text-sm text-stone-700">Corretor(a) de imóveis · CRECI {site.creci}</p>}
          </div>
        </div>
      </section>

      {testimonials && testimonials.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-16" aria-labelledby="dep">
          <h2 id="dep" className="mb-8 font-display text-3xl font-semibold">O que dizem os clientes</h2>
          <ul className="grid gap-6 md:grid-cols-3">
            {testimonials.map((d) => (
              <li key={d.id} className="rounded-2xl border border-black/10 p-6">
                <blockquote className="leading-relaxed">“{d.content}”</blockquote>
                <p className="mt-4 text-sm font-semibold">{d.author_name}{d.author_role ? <span className="font-normal text-stone-700"> · {d.author_role}</span> : null}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="contato" className="bg-stone-50 py-16" aria-label="Contato">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="font-display text-3xl font-semibold">Vamos conversar?</h2>
            <p className="mt-4 text-lg text-stone-800">Conte o que você procura e retornamos o mais rápido possível.</p>
            <ul className="mt-6 space-y-2 text-stone-800">
              {site.contact_phone && <li>Telefone: <a className="font-semibold underline" href={`tel:${site.contact_phone.replace(/[^\d+]/g, "")}`}>{site.contact_phone}</a></li>}
              {site.contact_email && <li>E-mail: <a className="font-semibold underline" href={`mailto:${site.contact_email}`}>{site.contact_email}</a></li>}
              {site.address && <li>{site.address}</li>}
            </ul>
          </div>
          <LeadForm slug={slug} base={base} />
        </div>
      </section>
    </>
  );
}
