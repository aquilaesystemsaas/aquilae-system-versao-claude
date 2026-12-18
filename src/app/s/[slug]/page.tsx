import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicSite, siteAssetUrl, siteBase, siteExtras, themeOf, type PublicProperty } from "@/lib/site";
import { layoutOf } from "@/lib/site-layouts";
import { accentOnTone } from "@/lib/color";
import { Blocks } from "@/components/site/blocks";
import { createPublicClient } from "@/lib/supabase/public";
import { searchProperties } from "@/lib/site-queries";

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
  const { blocks, tone } = layoutOf(site.settings);

  const [featured, latest, { data: testimonials }] = await Promise.all([
    sb.from("public_properties").select("*").eq("organization_id", site.organization_id).eq("is_featured", true).order("published_at", { ascending: false }).limit(12),
    searchProperties(site.organization_id, {}),
    sb.from("site_testimonials").select("id, author_name, author_role, content").eq("site_id", site.id).order("position").limit(6),
  ]);

  return (
    <Blocks blocks={blocks} site={site} base={base} slug={slug} accentText={tone === "dark" ? accentOnTone(t.accent, "#0F1318") : t.accentText}
      featured={(featured.data ?? []) as PublicProperty[]} latest={latest.items} testimonials={testimonials ?? []}
      extras={siteExtras(site.settings)} propertyCount={latest.total ?? latest.items.length} />
  );
}
