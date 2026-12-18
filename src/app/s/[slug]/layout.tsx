import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { layoutOf } from "@/lib/site-layouts";
import { getPublicSite, siteAssetUrl, siteBase, themeOf, whatsappLink } from "@/lib/site";
import { getSiteUrl } from "@/lib/site-url";
import { accentOnTone } from "@/lib/color";
import { CookieSettingsButton } from "@/components/cookie-consent";

export const revalidate = 60;

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getPublicSite(slug);
  if (!site) notFound();
  const base = await siteBase(slug);
  const t = themeOf(site);
  const { header, tone } = layoutOf(site.settings);
  const light = header === "light";
  const wa = whatsappLink(site);
  const name = site.broker_name || site.title;
  const logo = siteAssetUrl(site.logo_path);
  const style = { "--sp": t.primary, "--sa": t.accent, "--st": tone === "dark" ? accentOnTone(t.accent, "#131314") : t.accentText, "--sp-fg": t.primaryText, "--sa-fg": t.accentOn } as CSSProperties;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: site.agency_name || name,
    ...(site.contact_phone || site.whatsapp ? { telephone: site.contact_phone || site.whatsapp } : {}),
    ...(site.contact_email ? { email: site.contact_email } : {}),
    ...(site.address ? { address: site.address } : {}),
  };

  return (
    <div style={style} className={`zone ${tone === "dark" ? "zone-dark" : "zone-light"} min-h-screen`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className={light ? "border-b border-black/10 bg-white text-stone-900" : "bg-[var(--sp)] text-[var(--sp-fg)]"}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href={base || "/"} className="flex items-center gap-3">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt={`${site.agency_name || name} — início`} className="h-10 w-auto" />
            ) : <span className="font-display text-xl font-semibold">{site.agency_name || name}</span>}
          </Link>
          <nav aria-label="Principal" className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px]">
            <Link href={base || "/"} className="hover:underline">Início</Link>
            <Link href={`${base}/imoveis`} className="hover:underline">Imóveis</Link>
            <Link href={`${base}/#sobre`} className="hidden hover:underline sm:inline">Sobre</Link>
            <Link href={`${base}/#vender`} className="hidden hover:underline md:inline">Vender imóvel</Link>
            <Link href={`${base}/#contato`} className="hover:underline">Contato</Link>
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[var(--sa)] px-5 py-2 font-semibold text-[var(--sa-fg)]">WhatsApp<span className="sr-only"> (abre em nova aba)</span></a>}
          </nav>
        </div>
      </header>

      <main id="conteudo">{children}</main>

      <footer className="bg-[var(--sp)] text-[var(--sp-fg)]">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 md:grid-cols-3">
          <div>
            <p className="font-display text-xl font-semibold ">{site.agency_name || name}</p>
            {site.agency_name && <p className="mt-1 text-sm">{name}</p>}
            <p className="mt-2 text-sm">{site.creci ? `CRECI ${site.creci}` : null}</p>
            {site.address && <p className="mt-2 text-sm">{site.address}</p>}
          </div>
          <div className="space-y-1 text-sm">
            <p className="font-semibold ">Contato</p>
            {site.contact_phone && <p><a className="underline" href={`tel:${site.contact_phone.replace(/[^\d+]/g, "")}`}>{site.contact_phone}</a></p>}
            {site.contact_email && <p><a className="underline" href={`mailto:${site.contact_email}`}>{site.contact_email}</a></p>}
            {wa && <p><a className="underline" href={wa} target="_blank" rel="noopener noreferrer">Conversar no WhatsApp<span className="sr-only"> (abre em nova aba)</span></a></p>}
          </div>
          <nav aria-label="Legal" className="space-y-1 text-sm">
            <p className="font-semibold ">Informações</p>
            <p><Link className="underline" href={`${base}/politica-de-privacidade`}>Política de privacidade</Link></p>
            <p><CookieSettingsButton className="underline" /></p>
          </nav>
        </div>
        <div className="border-t border-current/20 px-6 py-4 text-center text-xs text-[var(--sp-fg)]">
          © {new Date().getFullYear()} {site.agency_name || name}. Site criado com <a className="underline" href={getSiteUrl()}>Aquilae System</a>.
        </div>
      </footer>

      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Conversar no WhatsApp (abre em nova aba)"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[var(--sa)] px-5 py-3 font-semibold text-[var(--sa-fg)] shadow-xl">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-1.4-.7-2.400-1.300-3.300-2.900-.1-.3.100-.4.200-.5l.4-.5.2-.4c.1-.1 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.300-.9.900-.9 2.200s.9 2.500 1 2.700c.1.200 1.800 2.800 4.400 3.900 1.600.7 2.200.7 3 .6.500-.1 1.500-.6 1.700-1.200.2-.6.200-1.100.2-1.200-.1-.1-.3-.2-.5-.3Z"/></svg>
          <span>WhatsApp</span>
        </a>
      )}
    </div>
  );
}
