import { PhoneIcon, MailIcon, MapPinIcon } from "@/components/icons";
import { SocialLinks } from "./social-links";
import Link from "next/link";
import type { Block } from "@/lib/site-layouts";
import { emParts, siteAssetUrl, whatsappLink, type PublicProperty, type Site } from "@/lib/site-shared";
import { PropertyCard } from "./property-card";
import { SearchForm } from "./search-form";
import { LeadForm } from "./lead-form";
import { ValuationForm } from "./valuation-form";

type Testimonial = { id: string; author_name: string; author_role: string | null; content: string };
type Extras = { photoCutout: boolean; statYears: string; statDeals: string };
type Props = { blocks: Block[]; site: Site; base: string; slug: string; featured: PublicProperty[]; latest: PublicProperty[]; testimonials: Testimonial[]; accentText: string; extras: Extras; propertyCount: number };

function Em({ text }: { text: string }) {
  return <>{emParts(text).map((p, i) => (p.em ? <em key={i} className="text-gold">{p.t}</em> : <span key={i}>{p.t}</span>))}</>;
}

const gridCols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" } as const;

export function Blocks({ blocks, site, base, slug, featured, latest, testimonials, accentText, extras, propertyCount }: Props) {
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
            if (style === "aquilae") {
              const wa = whatsappLink(site);
              const headline = b.title || site.tagline || "O lugar certo *muda tudo.*";
              const stats = [
                propertyCount > 0 ? [String(propertyCount), propertyCount === 1 ? "imóvel no site" : "imóveis no site"] : null,
                extras.statYears ? [extras.statYears, "anos de mercado"] : null,
                extras.statDeals ? [extras.statDeals, "negócios realizados"] : null,
              ].filter(Boolean) as string[][];
              return (
                <div key={b.id}>
                  <section className="zone zone-dark relative isolate overflow-hidden">
                    {hero && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={hero} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45" />
                    )}
                    <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0F1318f0_8%,#0F131866_62%,#0F131899),linear-gradient(0deg,#0F1318,transparent_26%)]" aria-hidden="true" />
                                        <div className="mx-auto grid max-w-6xl items-end gap-4 px-6 pt-14 md:min-h-[36rem] md:grid-cols-[1.05fr_0.95fr] md:pt-20">
                      <div className="pb-20 md:pb-28">
                        <p className="eyebrow">{sub}</p>
                        <h1 className="mt-5 font-display text-5xl font-medium leading-[1.05] md:text-6xl lg:text-7xl"><Em text={headline} /></h1>
                        <p className="mt-5 max-w-md text-lg text-paper/85">{b.text || "Encontre um imóvel que combina com seus planos, seu estilo e o seu próximo capítulo."}</p>
                        <div className="mt-8 flex flex-wrap gap-3">
                          <Link href={`${base}/imoveis`} className="btn btn-gold !rounded-xl uppercase tracking-widest !text-xs">Explorar imóveis →</Link>
                          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light !rounded-xl uppercase tracking-widest !text-xs">Falar no WhatsApp<span className="sr-only"> (abre em nova aba)</span></a>}
                        </div>
                        <p className="mt-6 text-sm text-paper/70">✓ Atendimento personalizado · Compra, venda e locação</p>
                      </div>
                      {photo && extras.photoCutout && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={photo} alt={`Foto de ${name}`} className="mx-auto max-h-[26rem] w-auto max-w-full self-end object-contain object-bottom md:ml-auto md:max-h-[34rem]" />
                      )}
                      {photo && !extras.photoCutout && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={photo} alt={`Foto de ${name}`} className="mx-auto mb-16 aspect-[4/5] w-60 rounded-2xl object-cover ring-1 ring-white/15 md:ml-auto md:mr-4 md:w-80" />
                      )}
                    </div>
                  </section>
                  <div className="relative z-10 mx-auto -mt-10 max-w-5xl px-4"><SearchForm action={`${base}/imoveis`} /></div>
                  {stats.length > 0 && (
                    <ul className="mx-auto flex max-w-4xl flex-wrap justify-center gap-x-14 gap-y-6 px-6 pb-4 pt-12 text-center">
                      {stats.map(([n, l]) => (
                        <li key={l}><span className="block font-display text-4xl font-medium text-gold">{n}</span><span className="text-sm text-muted">{l}</span></li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            }
            if (style === "split") {
              const img = hero || photo;
              return (
                <section key={b.id} className="bg-white">
                  <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-14 md:grid-cols-[1.1fr_1fr] md:py-20">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-widest" style={{ color: accentText }}>{sub}</p>
                      <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] md:text-6xl">{title}</h1>
                      {b.text && <p className="mt-5 max-w-lg text-lg text-slate-700">{b.text}</p>}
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
                  <p className="rounded-2xl bg-slate-100 px-6 py-12 text-center text-slate-700">Em breve novos imóveis por aqui.</p>
                ) : (
                  <ul className={`grid gap-6 ${gridCols[b.cols ?? 3]}`}>{list.map((p) => <li key={p.id}><PropertyCard p={p} base={base} /></li>)}</ul>
                )}
              </section>
            );
          }

          case "sobre":
            return (
              <section key={b.id} id="sobre" className={`${extras.photoCutout && photo ? "border-y border-line glow-soft pb-0 pt-16" : "bg-slate-50 py-16"}`} aria-labelledby={`b-${b.id}`}>
                <div className={`mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-[20rem_1fr] ${extras.photoCutout && photo ? "items-end" : "items-center"}`}>
                  {photo ? (
                    extras.photoCutout ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo} alt={`Foto de ${name}`} className="mx-auto h-80 w-auto max-w-full self-end object-contain object-bottom md:h-[26rem]" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo} alt={`Foto de ${name}`} className="aspect-[4/5] w-full rounded-2xl object-cover" />
                    )
                  ) : <div className="hidden md:block" />}
                  <div className={extras.photoCutout && photo ? "pb-14" : ""}>
                    <h2 id={`b-${b.id}`} className="font-display text-4xl font-medium"><Em text={b.title || `Sobre ${name}`} /></h2>
                    <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-slate-800">{b.text || site.about || "Atendimento personalizado do primeiro contato até a entrega das chaves."}</p>
                    {site.creci && <p className="mt-4 text-sm text-slate-700">Corretor(a) de imóveis · CRECI {site.creci}</p>}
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
                      <p className="mt-4 text-sm font-semibold">{d.author_name}{d.author_role ? <span className="font-normal text-slate-700"> · {d.author_role}</span> : null}</p>
                    </li>
                  ))}
                </ul>
              </section>
            );

          case "vender":
            return (
              <section key={b.id} id="vender" className="glow-soft py-16" aria-labelledby={`b-${b.id}`}>
                <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 md:grid-cols-[1fr_1.05fr]">
                  <div>
                    <p className="eyebrow">Venda com segurança</p>
                    <h2 id={`b-${b.id}`} className="mt-3 font-display text-4xl font-medium leading-tight md:text-5xl"><Em text={b.title || "Quer vender seu imóvel? *Descubra quanto ele vale.*"} /></h2>
                    <p className="mt-4 max-w-md text-lg text-slate-700">{b.text || "Conte sobre o imóvel e envie algumas fotos. Eu analiso e entro em contato com uma avaliação, sem compromisso."}</p>
                    <ul className="mt-6 space-y-3 text-slate-800">
                      {["Resposta direta do corretor", "Seus dados e fotos só servem para a avaliação", "Atendimento personalizado"].map((t) => (
                        <li key={t} className="flex items-center gap-3"><span className="flex h-6 w-6 items-center justify-center rounded-full border border-gold text-xs text-gold" aria-hidden="true">✓</span>{t}</li>
                      ))}
                    </ul>
                  </div>
                  <ValuationForm slug={slug} base={base} orgId={site.organization_id} />
                </div>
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
                {b.text && <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-slate-800">{b.text}</p>}
              </section>
            );

          case "contato":
            return (
              <section key={b.id} id="contato" className="bg-slate-50 py-16" aria-label="Contato">
                <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-[1fr_1.1fr]">
                  <div>
                    <h2 className="font-display text-3xl font-semibold">{b.title || "Vamos conversar?"}</h2>
                    <p className="mt-4 text-lg text-slate-800">{b.text || "Conte o que você procura e retornamos o mais rápido possível."}</p>
                    <ul className="mt-6 space-y-2 text-slate-800">
                      {site.contact_phone && <li className="flex items-center gap-3"><PhoneIcon size={20} className="shrink-0" /><a className="font-semibold underline" href={`tel:${site.contact_phone.replace(/[^\d+]/g, "")}`}>{site.contact_phone}</a></li>}
                      {site.contact_email && <li className="flex items-center gap-3"><MailIcon size={20} className="shrink-0" /><a className="font-semibold underline" href={`mailto:${site.contact_email}`}>{site.contact_email}</a></li>}
                      {site.address && <li className="flex items-start gap-3"><MapPinIcon size={20} className="mt-0.5 shrink-0" />{site.address}</li>}
                    </ul>
                    <SocialLinks social={site.social} className="mt-5 text-slate-800" />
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
