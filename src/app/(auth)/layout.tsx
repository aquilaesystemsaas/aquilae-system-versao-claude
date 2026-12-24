import Link from "next/link";
import { Logo } from "@/components/logo";
import { company } from "@/config/company";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const legal = "inline-flex min-h-11 items-center px-1 underline-offset-4 hover:text-accent hover:underline";
  return (
    <div className="min-h-dvh bg-band lg:grid lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="hidden flex-col justify-between border-r border-hair bg-slate-50 p-12 lg:flex">
        <Link href="/" aria-label="Voltar ao início" className="w-fit"><Logo height={64} /></Link>
        <p className="max-w-md font-display text-5xl leading-[1.08]">Um endereço profissional para cada imóvel que você <span className="text-accent">vende.</span></p>
      </aside>
      <div className="flex min-h-dvh flex-col px-6">
        <header className="pt-[calc(3.5rem+env(safe-area-inset-top))] lg:hidden">
          <Link href="/" aria-label="Voltar ao início" className="mx-auto block w-fit"><Logo height={68} /></Link>
        </header>
        <main id="conteudo" className="mx-auto w-full max-w-md py-11 lg:my-auto">{children}</main>
        <footer className="mt-auto pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-center text-xs text-muted">
          <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-3">
            <Link href="/termos" className={legal}>Termos de uso</Link>
            <Link href="/privacidade" className={legal}>Política de privacidade</Link>
            <Link href="/cookies" className={legal}>Cookies</Link>
          </nav>
          <p>© {new Date().getFullYear()} {company.legalName || company.tradeName}. Todos os direitos reservados.</p>
        </footer>
      </div>
    </div>
  );
}
