import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "./logo";
import { SiteMenu } from "./site-menu";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/#como-funciona", label: "Como funciona" },
  { href: "/#funcionalidades", label: "O que tem" },
  { href: "/planos", label: "Planos" },
  { href: "/#duvidas", label: "Dúvidas" },
];

export async function SiteHeader() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="mx-auto flex max-w-[72rem] items-center justify-between gap-3 px-5 py-4 md:px-6 md:py-6">
        <Link href="/" aria-label="Aquilae, página inicial"><Logo height={44} /></Link>
        <nav aria-label="Principal" className="hidden items-center gap-8 text-[0.9375rem] font-semibold text-tx2 lg:flex">{links.map((l) => <Link key={l.href} href={l.href} className="nav-link py-2 hover:text-tx">{l.label}</Link>)}</nav>
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle short className="icb text-tx2" />
          {user ? <Link href="/app" className="btn btn-sm btn-gold">Abrir o painel</Link> : <><Link href="/login" className="btn btn-sm">Entrar</Link><Link href="/cadastro" className="btn btn-sm btn-gold">Criar conta</Link></>}
        </div>
        <div className="flex items-center gap-1.5 lg:hidden">
          <Link href={user ? "/app" : "/login"} className="btn btn-sm btn-line">{user ? "Painel" : "Entrar"}</Link>
          <SiteMenu links={links} logged={Boolean(user)} />
        </div>
      </div>
    </header>
  );
}
