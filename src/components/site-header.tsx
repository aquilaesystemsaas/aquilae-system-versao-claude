import Link from "next/link";
import { Logo } from "./logo";
import { createClient } from "@/lib/supabase/server";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/#funcionalidades", label: "Funcionalidades" },
  { href: "/#como-funciona", label: "Como funciona" },
  { href: "/planos", label: "Planos" },
  { href: "/#duvidas", label: "Dúvidas" },
];

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4 sm:px-6 md:py-6">
        <Link href="/" aria-label="Aquilae System — início">
          <Logo height={44} />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-8 text-sm text-paper/80 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="nav-link transition-colors hover:text-gold-light">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-paper/80 transition-colors hover:text-gold-light" />
          {user ? (
            <Link href="/app" className="btn btn-gold">Abrir painel</Link>
          ) : (
            <>
              <Link href="/login" className="px-3 text-sm text-paper/80 transition-colors hover:text-gold-light">Entrar</Link>
              <Link href="/cadastro" className="btn btn-gold">Criar conta</Link>
            </>
          )}
        </div>
        <div className="flex items-center gap-2 md:hidden">
          {user ? (
            <Link href="/app" className="btn btn-gold !min-h-10 !px-4 !py-2 text-sm">Painel</Link>
          ) : (
            <Link href="/login" className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-paper/90">Entrar</Link>
          )}
          <details className="group">
            <summary className="flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded-full border border-white/25 px-4 text-sm font-medium">
              <span className="group-open:hidden">Menu</span><span className="hidden group-open:inline">Fechar</span>
            </summary>
            <div className="fixed inset-x-4 top-[4.75rem] z-40 rounded-2xl border border-white/10 bg-ink-2 p-3 text-paper">
              <nav className="flex flex-col" aria-label="Menu móvel">
                {links.map((l) => (
                  <Link key={l.href} href={l.href} className="flex min-h-12 items-center rounded-lg px-3 text-base hover:bg-white/5">{l.label}</Link>
                ))}
                <hr className="my-2 border-white/10" />
                <ThemeToggle className="mb-1 flex min-h-12 items-center gap-2 rounded-lg px-3 text-base hover:bg-white/5" />
                {user ? (
                  <Link href="/app" className="btn btn-gold">Abrir painel</Link>
                ) : (
                  <Link href="/cadastro" className="btn btn-gold">Criar conta</Link>
                )}
              </nav>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
