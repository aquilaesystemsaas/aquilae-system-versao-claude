import Link from "next/link";
import { Logo } from "./logo";
import { createClient } from "@/lib/supabase/server";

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
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" aria-label="Aquilae System — início">
          <Logo height={52} />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-8 text-sm text-paper/80 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="transition-colors hover:text-gold-light">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <Link href="/app" className="btn btn-gold">Abrir painel</Link>
          ) : (
            <>
              <Link href="/login" className="px-3 text-sm text-paper/80 transition-colors hover:text-gold-light">Entrar</Link>
              <Link href="/cadastro" className="btn btn-gold">Criar conta</Link>
            </>
          )}
        </div>
        <details className="relative md:hidden">
          <summary className="btn btn-ghost-light cursor-pointer list-none px-4 py-2">Menu</summary>
          <div className="absolute right-0 mt-3 w-64 rounded-2xl border border-white/10 bg-ink-2 p-4 text-sm text-paper shadow-2xl">
            <nav className="flex flex-col gap-1" aria-label="Menu móvel">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 hover:bg-white/5">{l.label}</Link>
              ))}
              <hr className="my-2 border-white/10" />
              {user ? (
                <Link href="/app" className="btn btn-gold">Abrir painel</Link>
              ) : (
                <>
                  <Link href="/login" className="rounded-lg px-3 py-2 hover:bg-white/5">Entrar</Link>
                  <Link href="/cadastro" className="btn btn-gold">Criar conta</Link>
                </>
              )}
            </nav>
          </div>
        </details>
      </div>
    </header>
  );
}
