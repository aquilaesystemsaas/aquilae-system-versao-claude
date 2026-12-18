import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { signOut } from "@/app/(auth)/actions";
import { adminRoleLabels, requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: { default: "Administração", template: "%s · Administração" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const links = [
  { href: "/admin", label: "Visão geral" },
  { href: "/admin/corretores", label: "Corretores" },
  { href: "/admin/planos", label: "Planos" },
  { href: "/admin/privacidade", label: "Pedidos LGPD" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const a = await requireAdmin();
  return (
    <div className="min-h-screen">
      <header className="zone-dark border-b border-white/10 bg-ink text-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 sm:px-6">
          <Link href="/admin" aria-label="Administração"><Logo height={34} /></Link>
          <nav aria-label="Administração" className="order-3 flex w-full gap-1 overflow-x-auto text-sm md:order-none md:w-auto md:flex-1">
            {links.map((l) => <Link key={l.href} href={l.href} className="nav-link whitespace-nowrap rounded-lg px-3 py-2 text-paper/80 hover:text-gold-light">{l.label}</Link>)}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-paper/60 sm:inline">{adminRoleLabels[a.role]}</span>
            <ThemeToggle className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-paper/80 hover:text-gold-light" />
            <Link href="/app" className="hidden text-paper/80 hover:text-gold-light sm:inline">Meu painel</Link>
            <form action={signOut}><button type="submit" className="min-h-10 rounded-lg px-3 text-paper/80 hover:text-gold-light">Sair</button></form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-6 md:py-10">{children}</main>
    </div>
  );
}
