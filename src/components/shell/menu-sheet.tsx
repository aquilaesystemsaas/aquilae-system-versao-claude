"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { imageUrl } from "@/lib/properties";
import { topicForPath } from "@/lib/help";
import type { Workspace } from "@/lib/workspace";
import { Avatar } from "../avatar";
import { GlobeIcon, LogOutIcon, SendIcon, XIcon } from "../icons";
import { InstallApp } from "../install-app";
import { SignOutButton } from "../sign-out-button";
import { ThemeSegment } from "../theme-toggle";
import { Sheet } from "../ui/sheet";
import { ShareLink } from "../share-link";
import { items, menuKeys, SoonIcon, type Counts } from "./nav";

type SiteCard = { slug: string; live: boolean; count: number; image: string | null };
let saved: { org: string; at: number; card: SiteCard } | null = null;

async function loadSite(org: string): Promise<SiteCard | null> {
  if (saved && saved.org === org && Date.now() - saved.at < 60_000) return saved.card;
  const sb = createClient();
  const [{ data: site }, { data: props, count }] = await Promise.all([
    sb.from("sites").select("slug, is_published").eq("organization_id", org).maybeSingle(),
    sb.from("properties").select("id, images:property_images(storage_path, is_cover)", { count: "exact" }).eq("organization_id", org).eq("status", "published").order("is_featured", { ascending: false }).order("created_at", { ascending: false }).limit(1),
  ]);
  if (!site) return null;
  const imgs = (props?.[0]?.images ?? []) as { storage_path: string; is_cover: boolean }[];
  const img = imgs.find((i) => i.is_cover) ?? imgs[0];
  const card = { slug: site.slug as string, live: Boolean(site.is_published), count: count ?? 0, image: img ? imageUrl(img.storage_path) : null };
  saved = { org, at: Date.now(), card };
  return card;
}

export function MenuSheet({ open, onClose, ws, counts }: { open: boolean; onClose: () => void; ws: Workspace; counts: Counts }) {
  const path = usePathname();
  const org = ws.organization.id;
  const [site, setSite] = useState<SiteCard | null | undefined>(undefined);
  useEffect(() => { // deixa pronto antes do primeiro toque
    const t = window.setTimeout(() => { void loadSite(org).then(setSite).catch(() => setSite(null)); }, 1500);
    return () => clearTimeout(t);
  }, [org]);
  useEffect(() => { if (open) void loadSite(org).then(setSite).catch(() => setSite(null)); }, [open, org]);
  const url = site && typeof window !== "undefined" ? `${window.location.origin}/s/${site.slug}` : "";

  return (
    <Sheet open={open} onClose={onClose} label="Menu e conta">
      <div onClick={(e) => { if ((e.target as HTMLElement).closest("a")) onClose(); }}>
        <div className="grid grid-cols-[3rem_minmax(0,1fr)_2.75rem] items-center gap-3.5 pt-1">
          <Avatar name={ws.fullName} size={48} />
          <div className="min-w-0"><p className="line-clamp-2 text-[1.125rem] font-semibold leading-6 tracking-[-0.018em]">{ws.fullName}</p><p className="line-clamp-2 text-sm text-tx2">{ws.subscription?.plan_name ? `Plano ${ws.subscription.plan_name}` : ws.organization.name}</p></div>
          <button type="button" className="icb -mr-2" onClick={onClose} aria-label="Fechar"><XIcon size={22} /></button>
        </div>

        {site !== null && (
          <section className="-mx-1 mt-4 grid grid-cols-[clamp(4.5rem,25vw,6rem)_minmax(0,1fr)] items-center gap-[clamp(0.625rem,3.4vw,0.875rem)] rounded-3xl bg-card p-2.5 shadow-[inset_0_0_0_1px_var(--c-line)]" aria-label="Meu site">
            {site?.image
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={site.image} alt="" className="thumb aspect-square w-full !rounded-2xl" />
              : <span className={`thumb flex aspect-square w-full items-center justify-center !rounded-2xl text-muted ${site ? "" : "sk"}`}>{site && <GlobeIcon size={26} />}</span>}
            <div className="min-w-0">
              <h2 className="text-base font-semibold"><Link href="/app/site">Meu site</Link></h2>
              <p className="text-sm text-tx2">{site ? (site.live ? (site.count === 1 ? "1 imóvel no ar" : `${site.count} imóveis no ar`) : "Ainda não publicado") : <span className="sk mt-1 h-4 w-28" />}</p>
              <div className="mt-2.5 flex flex-wrap gap-2 [&>*]:flex-auto sm:[&>*]:flex-none">
                {site?.live
                  ? <><ShareLink url={url} title={ws.organization.name} className="btn btn-sm btn-gold !px-3.5"><SendIcon size={17} strokeWidth={2} />Compartilhar</ShareLink><a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-line !px-3.5">Abrir</a></>
                  : <Link href="/app/site" className="btn btn-sm btn-gold !px-3.5">{site ? "Publicar meu site" : "Meu site"}</Link>}
              </div>
            </div>
          </section>
        )}

        <nav aria-label="Todas as páginas" className="mt-3.5 grid grid-cols-2 gap-x-[clamp(0.75rem,5vw,1.25rem)]">
          {menuKeys.map((k) => {
            const i = items[k], n = counts[k] ?? 0;
            const href = k === "help" ? `/app/ajuda/${topicForPath(path).slug}` : i.href;
            return (
              <Link key={k} href={href} className="grid h-[3.375rem] grid-cols-[1.375rem_minmax(0,1fr)_auto] items-center gap-[clamp(0.375rem,2.8vw,0.75rem)] border-b border-hair text-[clamp(0.75rem,3.95vw,1rem)] font-semibold tracking-[-0.015em] [&:nth-last-child(-n+2)]:border-b-0">
                <i.Icon size={21} className="text-tx2" /><span className="min-w-0 leading-[1.125rem]">{i.label}</span>
                {n > 0 && <b className="min-w-5 rounded-full bg-strong px-1.5 text-center text-xs font-semibold leading-5 text-[color:var(--c-strong-tx)]">{n}<span className="sr-only"> para ver</span></b>}
              </Link>
            );
          })}
          <span className="grid h-[3.375rem] grid-cols-[1.375rem_minmax(0,1fr)] items-center gap-[clamp(0.375rem,2.8vw,0.75rem)] text-[clamp(0.75rem,3.95vw,1rem)] text-muted"><SoonIcon size={21} /><span className="leading-[1.125rem]">Assinatura<span className="block text-xs leading-[0.9375rem]">em breve</span></span></span>
        </nav>

        <ThemeSegment className="-mx-1 mt-3" />
        <div className="mt-2 flex flex-wrap justify-around gap-x-2">
          <InstallApp icon className="flex min-h-11 items-center gap-2 px-3 text-sm font-semibold text-tx2" />
          <span className="flex items-center text-tx2"><LogOutIcon size={18} /><SignOutButton className="min-h-11 pl-2 pr-3 text-sm font-semibold" /></span>
        </div>
      </div>
    </Sheet>
  );
}
