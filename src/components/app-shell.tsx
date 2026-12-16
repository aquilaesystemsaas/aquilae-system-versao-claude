"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { signOut } from "@/app/(auth)/actions";
import type { Workspace } from "@/lib/workspace";

const nav = [
  { href: "/app", label: "Dashboard", ready: true },
  { href: "/app/imoveis", label: "Imóveis", ready: true },
  { href: "/app/leads", label: "Leads", ready: false },
  { href: "/app/contatos", label: "Contatos", ready: false },
  { href: "/app/negociacoes", label: "Negociações", ready: false },
  { href: "/app/agenda", label: "Agenda", ready: false },
  { href: "/app/site", label: "Meu site", ready: false },
  { href: "/app/relatorios", label: "Relatórios", ready: false },
  { href: "/app/assinatura", label: "Assinatura", ready: false },
];

const active = (path: string, href: string) => (href === "/app" ? path === "/app" : path === href || path.startsWith(href + "/"));

function NavList() {
  const path = usePathname();
  return (
    <ul className="space-y-1 text-sm">
      {nav.map((n) => (
        <li key={n.href}>
          {n.ready ? (
            <Link href={n.href} aria-current={active(path, n.href) ? "page" : undefined}
              className={`block rounded-lg px-3 py-2 transition-colors ${active(path, n.href) ? "bg-white/10 text-gold-light" : "text-paper/80 hover:bg-white/5 hover:text-paper"}`}>{n.label}</Link>
          ) : (
            <span className="flex items-center justify-between rounded-lg px-3 py-2 text-paper/60" aria-disabled="true">
              {n.label}<span className="text-[10px]">em breve</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

function Banner({ ws }: { ws: Workspace }) {
  if (ws.organization.status !== "active") {
    return <p role="alert" className="bg-red-100 px-6 py-2.5 text-center text-sm text-red-900">Sua conta está suspensa. Entre em contato com o suporte da Aquilae.</p>;
  }
  return null;
}

export function AppShell({ ws, children }: { ws: Workspace; children: React.ReactNode }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="hidden flex-col bg-ink p-6 text-paper lg:flex">
        <Logo height={44} />
        <p className="mt-8 truncate text-xs text-paper/50">{ws.organization.name}</p>
        <nav aria-label="Painel" className="mt-3 flex-1"><NavList /></nav>
        <form action={signOut}>
          <button type="submit" className="w-full rounded-lg px-3 py-2 text-left text-sm text-paper/70 hover:bg-white/5 hover:text-gold-light">Sair</button>
        </form>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="flex items-center justify-between bg-ink px-6 py-3 lg:hidden">
          <Logo height={36} />
          <details className="relative">
            <summary className="btn btn-ghost-light cursor-pointer list-none px-4 py-2">Menu</summary>
            <div className="absolute right-0 z-20 mt-3 w-64 rounded-2xl bg-ink p-4 text-paper shadow-2xl">
              <nav aria-label="Painel (móvel)"><NavList /></nav>
              <form action={signOut} className="mt-3 border-t border-white/10 pt-3">
                <button type="submit" className="w-full rounded-lg px-3 py-2 text-left text-sm text-paper/70 hover:bg-white/5">Sair</button>
              </form>
            </div>
          </details>
        </header>
        <Banner ws={ws} />
        <main id="conteudo" className="flex-1 px-6 py-10 md:px-10">{children}</main>
      </div>
    </div>
  );
}
