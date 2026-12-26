"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { topicForPath } from "@/lib/help";
import type { Workspace } from "@/lib/workspace";
import { brand } from "@/config/brand";
import { Avatar } from "./avatar";
import { City } from "./city";
import { CommitLogin } from "./commit-login";
import { Entrance } from "./entrance";
import { HelpIcon, LogOutIcon, MoreIcon, PlusIcon, SearchIcon } from "./icons";
import { AppWorker, InstallApp } from "./install-app";
import { Logo } from "./logo";
import { Bell } from "./notifications/bell";
import { UnreadProvider } from "./notifications/unread";
import { CREATE, SEARCH, type CreateSeed } from "./shell/bus";
import { CreateSheet } from "./shell/create-sheet";
import { MenuSheet } from "./shell/menu-sheet";
import { groups, isActive, items, type Counts, type NavKey } from "./shell/nav";
import { SearchSheet } from "./shell/search-sheet";
import { SignOutButton } from "./sign-out-button";
import { ThemeSegment } from "./theme-toggle";
import { AskHost, Toaster } from "./ui/feedback";

const dock: (NavKey | null)[] = ["home", "leads", null, "agenda", "properties"];

export function AppShell({ ws, counts = {}, unread = 0, hello, entering = false, children }: { ws: Workspace; counts?: Counts; unread?: number; hello: string; entering?: boolean; children: React.ReactNode }) {
  const path = usePathname();
  const [arriving, setArriving] = useState(entering);
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [seed, setSeed] = useState<CreateSeed | null>(null);
  const [pop, setPop] = useState(false);
  const me = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 14);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [path]);
  useEffect(() => { setMenu(false); setSearch(false); setPop(false); }, [path]);
  useEffect(() => {
    const create = (e: Event) => setSeed((e as CustomEvent<CreateSeed>).detail);
    const find = () => setSearch(true);
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(true); } };
    window.addEventListener(CREATE, create); window.addEventListener(SEARCH, find); window.addEventListener("keydown", key);
    return () => { window.removeEventListener(CREATE, create); window.removeEventListener(SEARCH, find); window.removeEventListener("keydown", key); };
  }, []);
  useEffect(() => {
    if (!pop) return;
    const off = (e: PointerEvent) => { if (!me.current?.contains(e.target as Node)) setPop(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setPop(false); };
    document.addEventListener("pointerdown", off); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", off); document.removeEventListener("keydown", esc); };
  }, [pop]);

  const topic = topicForPath(path);
  const plus = () => setSeed({ kind: path.startsWith("/app/agenda") ? "visit" : path.startsWith("/app/imoveis") ? "property" : "lead" });
  const others = (counts.rentals ?? 0) + (counts.valuations ?? 0);

  return (
    <UnreadProvider userId={ws.userId} initial={unread}>
      <div className="app shell min-h-dvh" data-entra={arriving ? "" : undefined}>
        {arriving && <Entrance onEnd={() => setArriving(false)} />}
        <aside className="side">
          <Link href="/app" aria-label="Início" className="-mt-1 mb-3 ml-1.5 w-fit"><Logo height={42} /></Link>
          <button type="button" className="btn btn-ink w-full" onClick={plus}><PlusIcon size={20} strokeWidth={2.2} />Criar</button>
          <nav aria-label="Painel" className="mt-3 pb-4">
            {groups.map((g) => (
              <div key={g.title ?? "principal"}>
                {g.title && <h2>{g.title}</h2>}
                <ul className="space-y-0.5">
                  {g.keys.map((k) => { const i = items[k], n = counts[k] ?? 0; return <li key={k}><Link href={i.href} className="side-a" aria-current={isActive(path, i.href) ? "page" : undefined}><i.Icon size={19} /><span>{i.label}</span>{n > 0 && <b>{n}<span className="sr-only"> para ver</span></b>}</Link></li>; })}
                </ul>
              </div>
            ))}
          </nav>
          <div className="side-me" ref={me}>
            {pop && (
              <div className="side-pop" role="group" aria-label="Sua conta">
                <ThemeSegment className="[&>button]:!gap-1.5 [&>button]:!px-1 [&>button]:!text-[0.8125rem] [&_svg]:hidden" />
                <div className="mt-1.5"><InstallApp icon className="side-a w-full !grid-cols-[1.1875rem_minmax(0,1fr)] text-left" /></div>
                <span className="side-a !grid-cols-[1.1875rem_minmax(0,1fr)]"><LogOutIcon size={19} /><SignOutButton className="text-left" /></span>
              </div>
            )}
            <button type="button" aria-expanded={pop} onClick={() => setPop((v) => !v)}>
              <Avatar name={ws.fullName} size={36} />
              <span className="min-w-0"><strong className="block truncate font-semibold">{ws.fullName}</strong><span className="block truncate text-tx2">{ws.subscription?.plan_name ?? ws.organization.name}</span></span>
              <MoreIcon size={20} className="text-muted" />
            </button>
          </div>
        </aside>

        <div className="main">
          <City veil="top" calm />
          <header className="topbar" data-solid={solid ? "" : undefined}>
            <Link href="/app" aria-label="Início" className="topbar-home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brand.emblem} alt="Aquilae" width={34} height={29} className="h-[1.8125rem] w-[2.125rem] object-contain" />
              {path === "/app" && <span className="topbar-hi">{hello}</span>}
            </Link>
            <span className="flex-1" />
            <button type="button" className="icb" aria-label="Buscar" onClick={() => setSearch(true)}><SearchIcon size={22} /></button>
            <Bell />
            <button type="button" className="me relative" aria-label={`Menu e conta de ${ws.fullName}${others > 0 ? `, ${others} para ver` : ""}`} aria-haspopup="dialog" onClick={() => setMenu(true)}>
              <Avatar name={ws.fullName} size={36} />{others > 0 && <i aria-hidden="true" className="icb-dot !right-1 !top-1" />}
            </button>
          </header>
          {ws.organization.status !== "active" && <p role="alert" className="top-warn">Sua conta está suspensa. Entre em contato com o suporte da Aquilae.</p>}
          <div className="folha">
            <div className="tools">
              <button type="button" className="tools-s" onClick={() => setSearch(true)}><SearchIcon size={18} />Buscar cliente, imóvel ou negócio<kbd>Ctrl K</kbd></button>
              <Bell />
              {!path.startsWith("/app/ajuda") && <Link href={`/app/ajuda/${topic.slug}`} className="icb" aria-label={`Ajuda: ${topic.title}`} title={`Ajuda: ${topic.title}`}><HelpIcon size={21} /></Link>}
            </div>
            <main id="conteudo" key={path} className="page">{children}</main>
          </div>
        </div>

        <nav aria-label="Painel" className="dock">
          {dock.map((k) => {
            if (!k) return <span key="plus" className="dock-plus"><button type="button" aria-label="Criar lead, visita, tarefa ou imóvel" aria-haspopup="dialog" onClick={plus}><PlusIcon size={25} strokeWidth={2.1} /></button></span>;
            const i = items[k], n = counts[k] ?? 0;
            return <Link key={k} href={i.href} aria-current={isActive(path, i.href) ? "page" : undefined}><i.Icon size={23} strokeWidth={1.7} />{n > 0 && <b>{n > 99 ? "99+" : n}<span className="sr-only"> novos</span></b>}{i.label}</Link>;
          })}
        </nav>

        <MenuSheet open={menu} onClose={() => setMenu(false)} ws={ws} counts={counts} />
        <SearchSheet open={search} onClose={() => setSearch(false)} />
        <CreateSheet seed={seed} onClose={() => setSeed(null)} />
        <AskHost /><Toaster /><CommitLogin /><AppWorker />
      </div>
    </UnreadProvider>
  );
}
