import Link from "next/link";
import { ArrowRightIcon, CheckIcon, MailIcon, MapPinIcon, PhoneIcon, UserIcon, WhatsAppIcon } from "@/components/icons";
import type { Block } from "@/lib/site-layouts";
import { emParts, siteAssetUrl, whatsappLink, type PublicProperty, type Site } from "@/lib/site-shared";
import { LeadForm } from "./lead-form";
import { PropertyCard } from "./property-card";
import { SearchForm } from "./search-form";
import { SocialLinks } from "./social-links";
import { ValuationForm } from "./valuation-form";

type Testimonial = { id: string; author_name: string; author_role: string | null; content: string };
type Extras = { photoCutout: boolean; statYears: string; statDeals: string };
type Props = { blocks: Block[]; site: Site; base: string; slug: string; featured: PublicProperty[]; latest: PublicProperty[]; testimonials: Testimonial[]; extras: Extras; propertyCount: number };

/** Texto do corretor: o trecho entre *asteriscos* fica na cor de destaque. */
function Em({ text }: { text: string }) {
  return <>{emParts(text).map((p, i) => (p.em ? <em key={i} className="text-gold">{p.t}</em> : <span key={i}>{p.t}</span>))}</>;
}
/** Sobre fundo colorido: o destaque usa a cor dos botões. */
function EmOn({ text }: { text: string }) {
  return <>{emParts(text).map((p, i) => (p.em ? <em key={i} style={{ color: "var(--sa)" }}>{p.t}</em> : <span key={i}>{p.t}</span>))}</>;
}

const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" } as const;
const H1 = "text-[2.5rem] leading-[2.75rem] md:text-[3.75rem] md:leading-[4rem]";

export function Blocks({ blocks, site, base, slug, featured, latest, testimonials, extras, propertyCount }: Props) {
  const name = site.broker_name || site.title, sub = `${name}${site.creci ? `, CRECI ${site.creci}` : ""}`;
  const hero = siteAssetUrl(site.hero_image_path), photo = siteAssetUrl(site.broker_photo_path), wa = whatsappLink(site);
  const list = `${base}/imoveis`;
  /* eslint-disable @next/next/no-img-element */
  return (
    <>
      {blocks.filter((b) => b.visible).map((b) => {
        const id = `b-${b.id}`;
        switch (b.type) {
          case "hero": {
            const style = b.style ?? "full", title = b.title || site.tagline || (style === "aquilae" ? "O lugar certo *muda tudo.*" : "Encontre o imóvel certo para você");
            if (style === "aquilae") {
              const stats = [propertyCount > 0 ? [String(propertyCount), propertyCount === 1 ? "imóvel no site" : "imóveis no site"] : null, extras.statYears ? [extras.statYears, "anos de mercado"] : null, extras.statDeals ? [extras.statDeals, "negócios realizados"] : null].filter(Boolean) as string[][];
              return (
                <div key={b.id}>
                  <section className="zone zone-dark relative isolate overflow-hidden !bg-[#0F1318]">
                    {hero && <img src={hero} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />}
                    <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(15,19,24,.8),rgba(15,19,24,.64)_55%,#0F1318)] md:bg-[linear-gradient(90deg,rgba(15,19,24,.88)_4%,rgba(15,19,24,.62)_48%,rgba(15,19,24,.12)),linear-gradient(0deg,#0F1318,transparent_24%)]" aria-hidden="true" />
                    <div className="mx-auto grid max-w-[72rem] items-end gap-2 px-5 pt-12 md:min-h-[35rem] md:grid-cols-[1.1fr_0.9fr] md:gap-8 md:px-6 md:pt-16">
                      <div className={`${photo ? "pb-8" : "pb-24"} md:pb-32`}>
                        <p className="font-semibold text-tx2">{sub}</p>
                        <h1 className={`mt-3 ${H1}`}><Em text={title} /></h1>
                        {b.text && <p className="mt-4 max-w-md text-lg leading-7 text-tx2">{b.text}</p>}
                        <div className="mt-7 flex flex-wrap gap-2.5">
                          <Link href={list} className="btn st-btn">Ver imóveis</Link>
                          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light"><WhatsAppIcon size={19} />Falar comigo<span className="sr-only"> no WhatsApp (abre em nova aba)</span></a>}
                        </div>
                      </div>
                      {photo && (extras.photoCutout ? <img src={photo} alt={`Foto de ${name}`} className="mx-auto max-h-[24rem] w-auto max-w-full self-end object-contain object-bottom md:ml-auto md:mr-0 md:max-h-[33rem]" /> : <img src={photo} alt={`Foto de ${name}`} className="mb-20 aspect-[5/4] w-full rounded-3xl object-cover object-top md:mb-28 md:ml-auto md:aspect-[4/5] md:w-[21rem]" />)}
                    </div>
                  </section>
                  <div className="relative z-10 mx-auto -mt-12 max-w-[56rem] px-5"><SearchForm action={list} /></div>
                  {stats.length > 1 && <ul className="mx-auto flex max-w-[56rem] flex-wrap gap-x-12 gap-y-5 px-6 pt-9 md:justify-center md:pt-11">{stats.map(([n, l]) => <li key={l}><span className="num block text-[2.25rem] font-medium leading-10 tracking-[-0.045em]">{n}</span><span className="text-[0.9375rem] text-tx2">{l}</span></li>)}</ul>}
                </div>
              );
            }
            if (style === "split") {
              const img = hero || photo;
              return (
                <section key={b.id} className="mx-auto grid max-w-[72rem] grid-cols-[minmax(0,1fr)] items-center gap-7 px-5 pt-5 md:px-6 md:pt-16 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
                  <div className="min-w-0 max-lg:order-2">
                    <p className="font-semibold text-tx2">{sub}</p>
                    <h1 className={`mt-3 ${H1}`}><Em text={title} /></h1>
                    {b.text && <p className="mt-4 max-w-lg text-lg leading-7 text-tx2">{b.text}</p>}
                    <SearchForm action={list} className="mt-7" />
                  </div>
                  {img && <img src={img} alt={img === photo ? `Foto de ${name}` : ""} className="aspect-[4/3] w-full rounded-3xl object-cover object-top lg:aspect-square" />}
                </section>
              );
            }
            const compact = style === "compact";
            return (
              <section key={b.id} className="relative isolate overflow-hidden bg-[var(--sp)] text-[var(--sp-fg)]">
                {hero && <><img src={hero} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" /><div className="absolute inset-0 -z-10 opacity-75" style={{ background: "var(--sp)" }} aria-hidden="true" /></>}
                <div className={`mx-auto max-w-[72rem] px-5 md:px-6 ${compact ? "py-9 md:py-12" : "pb-10 pt-16 md:pb-16 md:pt-28"}`}>
                  <p className="font-semibold opacity-85">{sub}</p>
                  <h1 className={`mt-2 max-w-[46rem] ${compact ? "text-[2rem] leading-[2.375rem] md:text-[2.75rem] md:leading-[3.125rem]" : H1}`}><EmOn text={title} /></h1>
                  {b.text && <p className="mt-4 max-w-xl text-lg leading-7 opacity-90">{b.text}</p>}
                  <SearchForm action={list} className={`max-w-[56rem] ${compact ? "mt-6" : "mt-9"}`} />
                </div>
              </section>
            );
          }

          case "destaques":
          case "recentes": {
            const fav = b.type === "destaques" && featured.length > 0, items = (fav ? featured : latest).slice(0, b.count ?? 6);
            return (
              <section key={b.id} className="st-sec" aria-labelledby={id}>
                <div className="mb-6 flex items-baseline justify-between gap-4 md:mb-8"><h2 id={id} className="st-h2"><Em text={b.title || (fav ? "Imóveis em destaque" : "Imóveis recentes")} /></h2>{items.length > 0 && <Link href={list} className="flex min-h-11 flex-none items-center gap-1.5 font-semibold text-[color:var(--st)] underline-offset-4 hover:underline">Ver todos<ArrowRightIcon size={18} /></Link>}</div>
                {items.length === 0 ? <p className="rounded-3xl bg-soft px-6 py-12 text-center text-tx2">Em breve, novos imóveis por aqui.</p> : <ul className={`grid gap-x-6 gap-y-9 ${cols[b.cols ?? 3]}`}>{items.map((p) => <li key={p.id}><PropertyCard p={p} base={base} /></li>)}</ul>}
              </section>
            );
          }

          case "sobre": {
            const cut = extras.photoCutout && photo;
            return (
              <section key={b.id} id="sobre" className="scroll-mt-16 bg-alt" aria-labelledby={id}>
                <div className={`mx-auto grid max-w-[72rem] gap-8 px-5 md:grid-cols-[20rem_1fr] md:gap-14 md:px-6 ${cut ? "items-end pt-12" : "items-center py-12 md:py-20"}`}>
                  {photo ? (cut ? <img src={photo} alt={`Foto de ${name}`} loading="lazy" className="mx-auto h-80 w-auto max-w-full self-end object-contain object-bottom max-md:order-2 md:h-[26rem]" /> : <img src={photo} alt={`Foto de ${name}`} loading="lazy" className="aspect-[5/4] w-full rounded-3xl object-cover object-top md:aspect-[4/5]" />) : <div className="hidden aspect-[4/5] items-center justify-center rounded-3xl bg-alt2 text-muted md:flex"><UserIcon size={56} strokeWidth={1.2} /></div>}
                  <div className={cut ? "md:pb-20" : ""}>
                    <h2 id={id} className="st-h2"><Em text={b.title || `Sobre ${name}`} /></h2>
                    <p className="mt-4 max-w-[38rem] whitespace-pre-line text-lg leading-8 text-tx2">{b.text || site.about || "Atendimento direto com o corretor, do primeiro contato até a entrega das chaves."}</p>
                    <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">{wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-line"><WhatsAppIcon size={19} />Falar comigo<span className="sr-only"> no WhatsApp (abre em nova aba)</span></a>}{site.creci && <span className="text-tx2">CRECI {site.creci}</span>}</p>
                  </div>
                </div>
              </section>
            );
          }

          case "depoimentos":
            if (!testimonials.length) return null;
            return (
              <section key={b.id} className="st-sec" aria-labelledby={id}>
                <h2 id={id} className="st-h2 mb-6 md:mb-8"><Em text={b.title || "O que dizem os clientes"} /></h2>
                <ul className="grid gap-8 md:grid-cols-3">{testimonials.map((d) => <li key={d.id} className="border-t-2 border-[var(--sa)] pt-5"><blockquote className="text-lg leading-7">“{d.content}”</blockquote><p className="mt-4 font-semibold">{d.author_name}</p>{d.author_role && <p className="text-[0.9375rem] text-tx2">{d.author_role}</p>}</li>)}</ul>
              </section>
            );

          case "vender":
            return (
              <section key={b.id} id="vender" className="scroll-mt-16" aria-labelledby={id}>
                <div className="st-sec grid items-start gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
                  <div className="lg:sticky lg:top-28">
                    <h2 id={id} className="text-[2.125rem] leading-[2.5rem] md:text-[3rem] md:leading-[3.25rem]"><Em text={b.title || "Quer vender seu imóvel? *Descubra quanto ele vale.*"} /></h2>
                    <p className="mt-4 max-w-md text-lg leading-7 text-tx2">{b.text || "Conte sobre o imóvel e mande algumas fotos. Eu analiso e respondo com uma avaliação, sem compromisso."}</p>
                    <ul className="mt-5 space-y-2.5">{["Quem responde sou eu, sem central de atendimento", "Seus dados e fotos servem só para a avaliação"].map((x) => <li key={x} className="flex items-start gap-3"><CheckIcon size={20} strokeWidth={2.2} className="mt-0.5 flex-none text-[color:var(--st)]" />{x}</li>)}</ul>
                  </div>
                  <ValuationForm slug={slug} base={base} orgId={site.organization_id} />
                </div>
              </section>
            );

          case "cta_whatsapp":
            if (!wa) return null;
            return (
              <section key={b.id} className="mx-auto max-w-[72rem] px-5 py-6 md:px-6 md:py-10">
                <div className="rounded-3xl bg-[var(--sp)] p-7 text-[var(--sp-fg)] md:flex md:items-center md:justify-between md:gap-8 md:p-11"><h2 className="max-w-xl text-[1.625rem] leading-8 md:text-[2rem] md:leading-10"><EmOn text={b.title || "Quer conversar sobre um imóvel?"} /></h2><a href={wa} target="_blank" rel="noopener noreferrer" className="btn st-btn mt-5 flex-none md:mt-0"><WhatsAppIcon size={20} />{b.button || "Chamar no WhatsApp"}<span className="sr-only"> (abre em nova aba)</span></a></div>
              </section>
            );

          case "texto":
            return <section key={b.id} className="mx-auto max-w-[44rem] px-5 py-12 md:py-16" aria-labelledby={b.title ? id : undefined}>{b.title && <h2 id={id} className="st-h2"><Em text={b.title} /></h2>}{b.text && <p className="mt-4 whitespace-pre-line text-lg leading-8 text-tx2">{b.text}</p>}</section>;

          case "contato":
            return (
              <section key={b.id} id="contato" className="scroll-mt-16 bg-alt" aria-labelledby={id}>
                <div className="st-sec grid items-start gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
                  <div>
                    <h2 id={id} className="st-h2"><Em text={b.title || "Vamos conversar?"} /></h2>
                    <p className="mt-4 max-w-md text-lg leading-7 text-tx2">{b.text || "Conte o que você procura. Eu respondo assim que ver."}</p>
                    <ul className="mt-4 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:gap-3 [&_a]:font-semibold">
                      {wa && <li><a className="hover:underline" href={wa} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={20} className="flex-none" />WhatsApp<span className="sr-only"> (abre em nova aba)</span></a></li>}
                      {site.contact_phone && <li><a className="hover:underline" href={`tel:${site.contact_phone.replace(/[^\d+]/g, "")}`}><PhoneIcon size={20} className="flex-none" />{site.contact_phone}</a></li>}
                      {site.contact_email && <li><a className="break-all hover:underline" href={`mailto:${site.contact_email}`}><MailIcon size={20} className="flex-none" />{site.contact_email}</a></li>}
                      {site.address && <li className="flex items-start gap-3 py-2"><MapPinIcon size={20} className="mt-0.5 flex-none" />{site.address}</li>}
                    </ul>
                    <SocialLinks social={site.social} className="mt-4" />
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
