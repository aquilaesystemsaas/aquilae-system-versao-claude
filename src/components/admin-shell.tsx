"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { brand } from "@/config/brand";
import { Avatar } from "./avatar";
import { City } from "./city";
import { CommitLogin } from "./commit-login";
import { Entrance } from "./entrance";
import { CardIcon, ChartIcon, LogOutIcon, ShieldIcon, UsersIcon } from "./icons";
import { Logo } from "./logo";
import { SignOutButton } from "./sign-out-button";
import { ThemeSegment, ThemeToggle } from "./theme-toggle";
import { AskHost, Toaster } from "./ui/feedback";

const links = [
  { href: "/admin", label: "Visão geral", Icon: ChartIcon },
  { href: "/admin/corretores", label: "Corretores", Icon: UsersIcon },
  { href: "/admin/planos", label: "Planos", Icon: CardIcon },
  { href: "/admin/privacidade", label: "Pedidos LGPD", Icon: ShieldIcon },
];
const active = (path: string, href: string) => (href === "/admin" ? path === href : path.startsWith(href));

/** Moldura da administração: a mesma do painel do corretor, só com as quatro telas dela. */
export function AdminShell({ role, email, open, entering = false, children }: { role: string; email: string; open: number; entering?: boolean; children: ReactNode }) {
  const path = usePathname();
  const [arriving, setArriving] = useState(entering);
  const [solid, setSolid] = useState(false);
  useEffect(() => { const on = () => setSolid(window.scrollY > 14); on(); window.addEventListener("scroll", on, { passive: true }); return () => window.removeEventListener("scroll", on); }, [path]);
  return (
    <div className="app admin shell min-h-dvh" data-entra={arriving ? "" : undefined}>
      {arriving && <Entrance onEnd={() => setArriving(false)} />}
      <aside className="side">
        <Link href="/admin" aria-label="Visão geral" className="-mt-1 mb-1 ml-1.5 w-fit"><Logo height={42} /></Link>
        <h2>Administração</h2>
        <nav aria-label="Administração"><ul className="space-y-0.5">{links.map((l) => <li key={l.href}><Link href={l.href} className="side-a" aria-current={active(path, l.href) ? "page" : undefined}><l.Icon size={19} /><span>{l.label}</span>{l.href.endsWith("privacidade") && open > 0 && <b>{open}<span className="sr-only"> em aberto</span></b>}</Link></li>)}</ul></nav>
        <div className="side-me space-y-2.5">
          <ThemeSegment className="[&>button]:!gap-1.5 [&>button]:!px-1 [&>button]:!text-[0.8125rem] [&_svg]:hidden" />
          <div className="flex items-center gap-2.5 text-sm leading-tight"><Avatar name={email} size={36} /><span className="min-w-0 flex-1"><strong className="block truncate font-semibold">{role}</strong><span className="block truncate text-tx2">{email}</span></span></div>
          <span className="side-a !grid-cols-[1.1875rem_minmax(0,1fr)]"><LogOutIcon size={19} /><SignOutButton className="text-left" /></span>
        </div>
      </aside>
      <div className="main">
        <City veil="top" calm />
        <header className="topbar" data-solid={solid ? "" : undefined}>
          <Link href="/admin" aria-label="Visão geral" className="topbar-home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={brand.emblem} alt="" width={34} height={29} className="h-[1.8125rem] w-[2.125rem] object-contain" /><span className="font-semibold">Administração</span>
          </Link>
          <span className="flex-1" /><ThemeToggle short className="icb" /><SignOutButton className="mini !min-h-10" />
        </header>
        <div className="folha"><main id="conteudo" key={path} className="page">{children}</main></div>
      </div>
      <nav aria-label="Administração" className="dock" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>{links.map((l) => <Link key={l.href} href={l.href} aria-current={active(path, l.href) ? "page" : undefined}><l.Icon size={22} strokeWidth={1.7} />{l.href.endsWith("privacidade") && open > 0 && <b>{open}<span className="sr-only"> em aberto</span></b>}{l.href.endsWith("privacidade") ? "LGPD" : l.label}</Link>)}</nav>
      <AskHost /><Toaster /><CommitLogin />
    </div>
  );
}
