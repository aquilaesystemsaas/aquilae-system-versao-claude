import { getPublicSite, siteBase } from "@/lib/site";
import { createPublicClient } from "@/lib/supabase/public";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 3600;

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getPublicSite(slug);
  if (!site) return new Response("Not found", { status: 404 });
  const base = `${getSiteUrl()}${await siteBase(slug)}`;
  const { data } = await createPublicClient().from("public_properties").select("slug, published_at").eq("organization_id", site.organization_id).limit(5000);
  const urls = [`${base}`, `${base}/imoveis`, `${base}/politica-de-privacidade`, ...(data ?? []).map((p) => `${base}/imovel/${p.slug}`)];
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${esc(u)}</loc></url>`).join("")}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
