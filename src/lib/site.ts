import { cache } from "react";
import { headers } from "next/headers";
import { createPublicClient } from "@/lib/supabase/public";
import type { Site } from "./site-shared";

export * from "./site-shared";

/** Carrega o site publicado pelo slug (uma vez por requisição). */
export const getPublicSite = cache(async (slug: string): Promise<Site | null> => {
  const { data } = await createPublicClient().from("sites").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
  return (data as Site | null) ?? null;
});

/** Base dos links: "/s/slug" no endereço da plataforma; "" quando o site responde no próprio domínio. */
export async function siteBase(slug: string): Promise<string> {
  const h = await headers();
  return h.get("x-site-base") ?? `/s/${slug}`;
}

