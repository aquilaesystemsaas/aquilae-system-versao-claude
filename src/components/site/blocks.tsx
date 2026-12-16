import Link from "next/link";
import type { Block } from "@/lib/site-layouts";
import { siteAssetUrl, whatsappLink, type PublicProperty, type Site } from "@/lib/site-shared";
import { PropertyCard } from "./property-card";
import { SearchForm } from "./search-form";
import { LeadForm } from "./lead-form";

type Testimonial = { id: string; author_name: string; author_role: string | null; content: string };
type Props = { blocks: Block[]; site: Site; base: string; slug: string; featured: PublicProperty[]; latest: PublicProperty[]; testimonials: Testimonial[]; accentText: string };

const gridCols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" } as const;

export function Blocks({ blocks, site, base, slug, featured, latest, testimonials, accentText }: Props) {
  const name = site.broker_name || site.title;
  const hero = siteAssetUrl(site.hero_image_path);
  const photo = siteAssetUrl(site.broker_photo_path);

  return (
    <>
      {blocks.filter((b) => b.visible).map((b) => {
        switch (b.type) {
          case "hero": {
            const style = b.style ?? "full";
            const title = b.title || site.tagline || "Encontre o imóvel certo para você";
            const sub = `${name}${site.creci ? ` · CRECI ${site.creci}` : ""}`;
            if (style === "split") {
              const img = hero || photo;
              return (
                <section key={b.id} className="bg-white">
                  <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-14 md:grid-cols-[1.1fr_1fr] md:py-20">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-widest" style={{ color: accentText }}>{sub}</p>
                      <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] md:text-6xl">{title}</h1>
                      {b.text && <p className="mt-5 max-w-lg text-lg text-stone-700">{b.text}</p>}
                    </div>
                    {img && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img} alt="" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-xl" />
                    )}
                    <div className="md:col-span-2"><SearchForm action={`${base}/imoveis`} bordered /></div>
                  </div>
                </section>
              );
            }
            const compact = style === "compact";
            return (
              <section key={b.id} className="relative bg-[var(--sp)] text-[var(--sp-fg)]">
                {hero && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
                )}
                <div className={`relative mx-auto max-w-6xl px-6 ${compact ? "py-10 md:py-12" : "py-20 md:py-28"}`}>
                  <h1 className={`max-w-3xl font-display font-semibold leading-tight ${compact ? "text-3xl md:text-4xl" : "text-4xl md:text-6xl"}`}>{title}</h1>
                  <p className={`max-w-xl ${compact ? "mt-2" : "mt-4 text-lg"}`}>{b.text || sub}</p>
                  <div className={compact ? "mt-6" : "mt-10"}><SearchForm action={`${base}/imoveis`} /></div>
                </div>
              </section>
            );
          }

          case "destaques":
          case "recentes": {
            const list = (b.type === "destaques" && featured.length ? featured : latest).slice(0, b.count ?? 6);
            const title = b.title || (b.type === "destaques" && featured.length ? "Imóveis em destaque" : "Imóveis recentes");
            return (
              <section key={b.id} className="mx-auto max-w-6xl px-6 py-14" aria-labelledby={`b-${b.id}`}>
                <div className="mb-8 flex items-end justify-between gap-4">
                  <h2 id={`b-${b.id}`} className="font-display text-3xl font-semibold">{title}</h2>
                  <Link href={`${base}/imoveis`} className="font-semibold underline" style={{ color: accentText }}>Ver todos</Link>
                </div>
                {list.length === 0 ? (
                  <p className="rounded-2xl bg-stone-100 px-6 py-12 text-center text-stone-700">Em breve novos imóveis por aqui.</p>
                ) : (
                  <ul className={`grid gap-6 ${gridCols[b.cols ?? 3]}`}>{list.map((p) => <li key={p.id}><PropertyCard p={p} base={base} /></li>)}</ul>
                )}
              </section>
            );
          }

          case "sobre":
            return (
              <section key={b.id} id="sobre" className="bg-stone-50 py-16" aria-labelledby={`b-${b.id}`}>
                <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 md:grid-cols-[18rem_1fr]">
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo} alt={`Foto de ${name}`} className="aspect-[4/5] w-full rounded-2xl object-cover" />
                  ) : <div className="hidden md:block" />}
                  <div>
                    <h2 id={`b-${b.id}`} className="font-display text-3xl font-semibold">{b.title || `Sobre ${name}`}</h2>
                    <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-stone-800">{b.text || site.about || "Atendimento personalizado do primeiro contato até a entrega das chaves."}</p>
                    {site.creci && <p className="mt-4 text-sm text-stone-700">Corretor(a) de imóveis · CRECI {site.creci}</p>}
                  </div>
                </div>
              </section>
            );

          case "depoimentos":
            if (!testimonials.length) return null;
            return (
              <section key={b.id} className="mx-auto max-w-6xl px-6 py-16" aria-labelledby={`b-${b.id}`}>
                <h2 id={`b-${b.id}`} className="mb-8 font-display text-3xl font-semibold">{b.title || "O que dizem os clientes"}</h2>
                <ul className="grid gap-6 md:grid-cols-3">
                  {testimonials.map((d) => (
                    <li key={d.id} className="rounded-2xl border border-black/10 p-6">
                      <blockquote className="leading-relaxed">“{d.content}”</blockquote>
                      <p className="mt-4 text-sm font-semibold">{d.author_name}{d.author_role ? <span className="font-normal text-stone-700"> · {d.author_role}</span> : null}</p>
                    </li>
                  ))}
                </ul>
              </section>
            );

          case "cta_whatsapp": {
            const wa = whatsappLink(site);
            if (!wa) return null;
            return (
              <section key={b.id} className="mx-auto max-w-6xl px-6 py-10">
                <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-[var(--sp)] p-8 text-[var(--sp-fg)] md:p-10">
                  <h2 className="max-w-xl font-display text-2xl font-semibold md:text-3xl">{b.title || "Quer conversar sobre um imóvel?"}</h2>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[var(--sa)] px-7 py-3.5 font-semibold text-[var(--sa-fg)]">{b.button || "Chamar no WhatsApp"}<span className="sr-only"> (abre em nova aba)</span></a>
                </div>
              </section>
            );
          }

          case "texto":
            return (
              <section key={b.id} className="mx-auto max-w-3xl px-6 py-12" aria-labelledby={`b-${b.id}`}>
                {b.title && <h2 id={`b-${b.id}`} className="font-display text-3xl font-semibold">{b.title}</h2>}
                {b.text && <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-stone-800">{b.text}</p>}
              </section>
            );

          case "contato":
            return (
              <section key={b.id} id="contato" className="bg-stone-50 py-16" aria-label="Contato">
                <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-[1fr_1.1fr]">
                  <div>
                    <h2 className="font-display text-3xl font-semibold">{b.title || "Vamos conversar?"}</h2>
                    <p className="mt-4 text-lg text-stone-800">{b.text || "Conte o que você procura e retornamos o mais rápido possível."}</p>
                    <ul className="mt-6 space-y-2 text-stone-800">
                      {site.contact_phone && <li>Telefone: <a className="font-semibold underline" href={`tel:${site.contact_phone.replace(/[^\d+]/g, "")}`}>{site.contact_phone}</a></li>}
                      {site.contact_email && <li>E-mail: <a className="font-semibold underline" href={`mailto:${site.contact_email}`}>{site.contact_email}</a></li>}
                      {site.address && <li>{site.address}</li>}
                    </ul>
                  </div>
                  <LeadForm slug={slug} base={base} />
                </div>
              </section>
            );
        }
      })}
    </>
  );
}
