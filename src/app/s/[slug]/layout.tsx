import type { CSSProperties } from "react";
import Link from "next/link";
import { PhoneIcon, MailIcon, MapPinIcon, WhatsAppIcon } from "@/components/icons";
import { SocialLinks } from "@/components/site/social-links";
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
  const style = { "--sp": t.primary, "--sa": t.accent, "--st": tone === "dark" ? accentOnTone(t.accent, "#0F1318") : t.accentText, "--sp-fg": t.primaryText, "--sa-fg": t.accentOn } as CSSProperties;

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
      <header className={light ? "border-b border-black/10 bg-white text-slate-900" : "bg-[var(--sp)] text-[var(--sp-fg)]"}>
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
            {site.address && <p className="mt-2 flex items-start gap-2 text-sm"><MapPinIcon size={16} className="mt-0.5 shrink-0" />{site.address}</p>}
          </div>
          <div className="space-y-1 text-sm">
            <p className="font-semibold ">Contato</p>
            {site.contact_phone && <p className="flex items-center gap-2"><PhoneIcon size={16} className="shrink-0" /><a className="underline" href={`tel:${site.contact_phone.replace(/[^\d+]/g, "")}`}>{site.contact_phone}</a></p>}
            {site.contact_email && <p className="flex items-center gap-2"><MailIcon size={16} className="shrink-0" /><a className="underline" href={`mailto:${site.contact_email}`}>{site.contact_email}</a></p>}
            {wa && <p className="flex items-center gap-2"><WhatsAppIcon size={16} className="shrink-0" /><a className="underline" href={wa} target="_blank" rel="noopener noreferrer">Conversar no WhatsApp<span className="sr-only"> (abre em nova aba)</span></a></p>}
            <SocialLinks social={site.social} className="!mt-3" />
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
          <WhatsAppIcon size={20} />
          <span>WhatsApp</span>
        </a>
      )}
    </div>
  );
}
