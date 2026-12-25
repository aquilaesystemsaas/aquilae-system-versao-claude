import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CookieSettingsButton } from "@/components/cookie-consent";
import { MailIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { SocialLinks } from "@/components/site/social-links";
import { accentOnTone, hexToRgb } from "@/lib/color";
import { getPublicSite, siteAssetUrl, siteBase, themeOf, whatsappLink } from "@/lib/site";
import { layoutOf } from "@/lib/site-layouts";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 60;

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getPublicSite(slug);
  if (!site) notFound();
  const base = await siteBase(slug);
  const t = themeOf(site);
  const { header, tone, blocks } = layoutOf(site.settings);
  const light = header === "light", dark = tone === "dark", wa = whatsappLink(site);
  const name = site.broker_name || site.title, brand = site.agency_name || name, logo = siteAssetUrl(site.logo_path);
  const onDark = accentOnTone(t.accent, "#0F1318"), text = dark ? onDark : t.accentText;
  const style = { "--sp": t.primary, "--sa": t.accent, "--st": text, "--sd": onDark, "--sp-fg": t.primaryText, "--sa-fg": t.accentOn, "--sa-rgb": hexToRgb(t.accent).join(" "), "--gold-rgb": hexToRgb(t.accent).join(" "), "--c-goldline": dark ? onDark : t.accent, "--c-gold-text": text } as CSSProperties;
  const has = (k: string) => blocks.some((b) => b.visible && b.type === k);
  const links: [string, string][] = [[`${base}/imoveis`, "Imóveis"], ...(has("sobre") ? [[`${base}/#sobre`, "Sobre"] as [string, string]] : []), ...(has("vender") ? [[`${base}/#vender`, "Vender imóvel"] as [string, string]] : []), ...(has("contato") ? [[`${base}/#contato`, "Contato"] as [string, string]] : [])];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: brand,
    ...(site.contact_phone || site.whatsapp ? { telephone: site.contact_phone || site.whatsapp } : {}),
    ...(site.contact_email ? { email: site.contact_email } : {}),
    ...(site.address ? { address: site.address } : {}),
  };

  return (
    <div style={style} className={`st zone ${dark ? "zone-dark" : "zone-light"} min-h-screen`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className={`st-head ${light ? (dark ? "bg-[color:var(--c-bg)] text-tx shadow-[0_1px_0_var(--c-line)]" : "bg-[#fff] text-[#0E1620] shadow-[0_1px_0_rgba(14,22,32,.1)]") : "bg-[var(--sp)] text-[var(--sp-fg)]"}`}>
        <div>
          <Link href={base || "/"} aria-label={`${brand}, página inicial`} className="mr-auto flex min-h-11 min-w-0 items-center">
            {logo
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={logo} alt={brand} className="h-9 w-auto max-w-[11rem] object-contain object-left md:h-10" /> : <span className="line-clamp-2 text-[clamp(0.9375rem,4.6vw,1.125rem)] font-semibold leading-[1.2] tracking-[-0.025em]">{brand}</span>}
          </Link>
          <nav aria-label="Principal" className="flex items-center">{links.map(([h, l], i) => <Link key={h} href={h} className={`hover:underline hover:underline-offset-4 ${i && l !== "Contato" ? "!hidden lg:!inline-flex" : ""}`}>{l}</Link>)}</nav>
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-sm st-btn !hidden lg:!inline-flex"><WhatsAppIcon size={19} />WhatsApp<span className="sr-only"> (abre em nova aba)</span></a>}
        </div>
      </header>

      <main id="conteudo">{children}</main>

      <footer className="bg-[var(--sp)] text-[var(--sp-fg)]">
        <div className="mx-auto grid max-w-[72rem] grid-cols-2 gap-x-6 gap-y-9 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr] md:px-6">
          <div className="max-md:col-span-2">
            <p className="text-xl font-semibold tracking-[-0.025em]">{brand}</p>
            {site.agency_name && <p className="mt-1">{name}</p>}
            {site.creci && <p className="mt-1 opacity-80">CRECI {site.creci}</p>}
            {site.address && <p className="mt-3 flex items-start gap-2 text-[0.9375rem]"><MapPinIcon size={18} className="mt-0.5 flex-none" />{site.address}</p>}
            <SocialLinks social={site.social} className="mt-5" />
          </div>
          <div className="text-[0.9375rem]">
            <p className="font-semibold">Contato</p>
            <ul className="mt-1.5 [&_a]:inline-flex [&_a]:min-h-10 [&_a]:items-center [&_a]:gap-2.5">
              {wa && <li><a className="hover:underline" href={wa} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} className="flex-none" />WhatsApp<span className="sr-only"> (abre em nova aba)</span></a></li>}
              {site.contact_phone && <li><a className="hover:underline" href={`tel:${site.contact_phone.replace(/[^\d+]/g, "")}`}><PhoneIcon size={18} className="flex-none" />{site.contact_phone}</a></li>}
              {site.contact_email && <li><a className="break-all hover:underline" href={`mailto:${site.contact_email}`}><MailIcon size={18} className="flex-none" />{site.contact_email}</a></li>}
            </ul>
          </div>
          <nav aria-label="Páginas" className="text-[0.9375rem]">
            <p className="font-semibold">Páginas</p>
            <ul className="mt-1.5 [&_a]:inline-flex [&_a]:min-h-10 [&_a]:items-center [&_button]:min-h-10">
              {links.map(([h, l]) => <li key={h}><Link className="hover:underline" href={h}>{l}</Link></li>)}
              <li><Link className="hover:underline" href={`${base}/politica-de-privacidade`}>Política de privacidade</Link></li>
              <li><CookieSettingsButton className="text-left hover:underline" /></li>
            </ul>
          </nav>
        </div>
        <p className="border-t border-[color:color-mix(in_srgb,currentColor_18%,transparent)] px-5 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-5 text-center text-sm opacity-80 lg:pb-5">© {new Date().getFullYear()} {brand}. Site feito com <a className="underline underline-offset-4" href={getSiteUrl()}>Aquilae</a>.</p>
      </footer>

      {wa && <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Conversar no WhatsApp (abre em nova aba)" className="st-wa st-btn fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full shadow-[0_14px_30px_-10px_rgba(8,14,22,.55)]"><WhatsAppIcon size={26} /></a>}
    </div>
  );
}
