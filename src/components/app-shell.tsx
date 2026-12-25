"use client";
import Link from "next/link";
import { useRef } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { InstallApp } from "./install-app";
import { ThemeToggle } from "./theme-toggle";
import { Avatar } from "./avatar";
import { HelpFab } from "./help-fab";
import { CommitLogin } from "./commit-login";
import { HomeIcon, BuildingIcon, FunnelIcon, ValuationIcon, GlobeIcon, UsersIcon, DealIcon, CalendarIcon, ChartIcon, CardIcon, HelpIcon, KeyIcon, SettingsIcon } from "./icons";
import { SignOutButton } from "./sign-out-button";
import { Bell } from "./notifications/bell";
import { UnreadProvider } from "./notifications/unread";
import type { Workspace } from "@/lib/workspace";

const nav = [
  { href: "/app", Icon: HomeIcon, label: "Início", ready: true },
  { href: "/app/imoveis", Icon: BuildingIcon, label: "Imóveis", ready: true },
  { href: "/app/leads", Icon: FunnelIcon, label: "Leads", ready: true },
  { href: "/app/avaliacoes", Icon: ValuationIcon, label: "Avaliação de imóvel", ready: true },
  { href: "/app/site", Icon: GlobeIcon, label: "Meu site", ready: true },
  { href: "/app/contatos", Icon: UsersIcon, label: "Contatos", ready: true },
  { href: "/app/negociacoes", Icon: DealIcon, label: "Negociações", ready: true },
  { href: "/app/alugueis", Icon: KeyIcon, label: "Aluguéis", ready: true },
  { href: "/app/agenda", Icon: CalendarIcon, label: "Agenda", ready: true },
  { href: "/app/relatorios", Icon: ChartIcon, label: "Relatórios", ready: true },
  { href: "/app/assinatura", Icon: CardIcon, label: "Assinatura", ready: false },
  { href: "/app/configuracoes", Icon: SettingsIcon, label: "Configurações", ready: true },
  { href: "/app/ajuda", Icon: HelpIcon, label: "Ajuda", ready: true },
];
const tabs = ["/app", "/app/imoveis", "/app/leads", "/app/site"];

const active = (path: string, href: string) => (href === "/app" ? path === "/app" : path === href || path.startsWith(href + "/"));

const icons: Record<string, React.ReactNode> = {
  "/app": <path d="M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10" />,
  "/app/imoveis": <path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6" />,
  "/app/leads": <path d="M4 5h16v11H9l-5 4V5Z" />,
  "/app/site": <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.500 18.300 12 21c-2.500-2.700-3.800-5.700-3.800-9S9.500 5.700 12 3Z" />,
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3.2" />,
};
const MoreIcon = ({ k }: { k: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[k]}</svg>
);

function NavList({ path, badge, badge2 }: { path: string; badge: number; badge2: number }) {
  return (
    <ul className="space-y-1 text-[15px]">
      {nav.map((n) => (
        <li key={n.href}>
          {n.ready ? (
            <Link href={n.href} aria-current={active(path, n.href) ? "page" : undefined}
              className={`flex min-h-11 items-center justify-between rounded-lg px-3 py-2 transition-colors ${active(path, n.href) ? "bg-gold font-semibold !text-ink" : "text-tx2 hover:bg-soft hover:text-tx"}`}>
              <span className="flex items-center gap-3"><n.Icon size={18} className="shrink-0 opacity-80" />{n.label}</span>
              {((n.href === "/app/leads" && badge > 0) || (n.href === "/app/avaliacoes" && badge2 > 0)) && <span className="rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-ink ring-1 ring-ink/30">{n.href === "/app/leads" ? badge : badge2}<span className="sr-only"> novos</span></span>}
            </Link>
          ) : (
            <span className="flex min-h-11 items-center justify-between rounded-lg px-3 py-2 text-tx2" aria-disabled="true">
              <span className="flex items-center gap-3"><n.Icon size={18} className="shrink-0 opacity-70" />{n.label}</span><span className="text-[11px]">em breve</span>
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

export function AppShell({ ws, newLeads = 0, newValuations = 0, unread = 0, children }: { ws: Workspace; newLeads?: number; newValuations?: number; unread?: number; children: React.ReactNode }) {
  const path = usePathname();
  const sheet = useRef<HTMLDialogElement>(null);
  const inMore = !tabs.some((t) => active(path, t));

  return (
    <UnreadProvider userId={ws.userId} initial={unread}>
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      {/* menu lateral (computador) */}
      <aside className="hidden flex-col overflow-y-auto border-r border-hair bg-band p-6 text-tx lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <Logo height={44} />
        <div className="mt-7 flex items-center gap-3">
          <Avatar name={ws.fullName} size={38} />
          <p className="min-w-0 flex-1 text-sm font-semibold leading-tight"><span className="block truncate">{ws.fullName}</span><span className="mt-0.5 block truncate text-xs font-normal text-muted">{ws.organization.name}</span></p>
          <Bell />
        </div>
        <nav aria-label="Painel" className="mt-3 flex-1"><NavList path={path} badge={newLeads} badge2={newValuations} /></nav>
        <div className="mb-3"><InstallApp className="btn btn-ghost-dark w-full !py-2.5" label="Instalar o app" /></div>
        <ThemeToggle className="mb-1 flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-tx2 hover:bg-soft hover:text-accent" />
        <SignOutButton className="min-h-11 w-full rounded-lg px-3 py-2 text-left text-sm text-tx2 hover:bg-soft hover:text-accent" />
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* topo (celular) */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-hair bg-band px-4 pb-2.5 pt-[calc(0.625rem+env(safe-area-inset-top))] lg:hidden">
          <Link href="/app" aria-label="Início"><Logo height={34} /></Link>
          <div className="flex items-center gap-2.5">
            <HelpFab inline />
            <Bell />
            <Link href="/app/configuracoes" aria-label={`Configurações da conta de ${ws.fullName}`} className="rounded-full"><Avatar name={ws.fullName} size={40} /></Link>
          </div>
        </header>
        <Banner ws={ws} />
        <main id="conteudo" className="flex-1 px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-6 sm:px-6 md:px-10 md:py-10 lg:pb-10">{children}</main>
      </div>

      <HelpFab />
      <CommitLogin />

      {/* barra de abas (celular) */}
      <nav aria-label="Painel" className="fixed inset-x-0 bottom-0 z-40 border-t border-hair bg-band pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {tabs.map((href) => {
            const item = nav.find((n) => n.href === href)!;
            const on = active(path, href);
            return (
              <li key={href}>
                <Link href={href} aria-current={on ? "page" : undefined}
                  className={`relative flex min-h-[3.75rem] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${on ? "text-accent" : "text-tx2"}`}>
                  <item.Icon size={24} />
                  {item.label}
                  {href === "/app/leads" && newLeads > 0 && <span className="absolute right-[22%] top-1.5 min-w-[1.25rem] rounded-full bg-gold px-1 text-center text-[11px] font-bold leading-5 text-ink">{newLeads}<span className="sr-only"> novos</span></span>}
                </Link>
              </li>
            );
          })}
          <li>
            <button type="button" onClick={() => sheet.current?.showModal()} aria-haspopup="dialog"
              className={`flex min-h-[3.75rem] w-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${inMore ? "text-accent" : "text-tx2"}`}>
              <span className="relative"><MoreIcon k="more" />{newValuations > 0 && <span className="absolute -right-1 -top-0.5 h-2.5 w-2.5 rounded-full bg-gold ring-2 ring-band" aria-hidden="true" />}</span>Mais{newValuations > 0 && <span className="sr-only"> — há pedidos de avaliação novos</span>}
            </button>
          </li>
        </ul>
      </nav>

      {/* folha "Mais" (celular) */}
      <dialog ref={sheet} aria-label="Mais opções" onClick={(e) => { if (e.target === sheet.current) sheet.current?.close(); }}
        className="m-0 mb-0 mt-auto w-full max-w-none rounded-t-3xl bg-band p-0 text-tx backdrop:bg-black/60 lg:hidden">
        <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) sheet.current?.close(); }}>
          <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-hair" aria-hidden="true" />
          <p className="mb-2 truncate text-xs text-tx2">{ws.organization.name}</p>
          <NavList path={path} badge={newLeads} badge2={newValuations} />
          <div className="mt-4 space-y-3 border-t border-hair pt-4">
            <InstallApp className="btn btn-gold w-full" label="Instalar o app no celular" />
            <ThemeToggle className="btn btn-ghost-dark w-full" />
            <SignOutButton className="btn btn-ghost-dark w-full" />
            <button type="button" onClick={() => sheet.current?.close()} className="min-h-11 w-full text-sm text-tx2">Fechar</button>
          </div>
        </div>
      </dialog>
    </div>
    </UnreadProvider>
  );
}
