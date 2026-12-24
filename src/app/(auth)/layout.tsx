import Link from "next/link";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="zone-dark gold-glow relative hidden flex-col justify-between overflow-hidden border-r border-white/10 p-12 text-paper lg:flex">
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-gold/15 blur-3xl" aria-hidden="true" />
        <Link href="/" aria-label="Voltar ao início"><Logo height={64} /></Link>
        <p className="relative max-w-sm font-display text-5xl font-medium leading-[1.05]">Um endereço profissional para cada imóvel que você <em className="text-gold">vende.</em></p>
      </aside>
      <main id="conteudo" className="flex min-h-screen flex-col lg:min-h-0 lg:items-center lg:justify-center">
        {/* Celular: faixa escura com a logo ao centro, um pouco abaixo do topo */}
        <header className="zone-dark gold-glow relative overflow-hidden px-6 pb-16 pt-14 text-center text-paper lg:hidden">
          <div className="pointer-events-none absolute left-1/2 top-0 h-56 w-72 -translate-x-1/2 rounded-full bg-gold/20 blur-3xl" aria-hidden="true" />
          <Link href="/" aria-label="Voltar ao início" className="relative mx-auto flex w-fit"><Logo height={60} /></Link>
          <p className="relative mt-4 text-sm text-paper/65">O escritório digital de quem trabalha sozinho.</p>
        </header>
        <div className="relative -mt-7 flex-1 rounded-t-[1.75rem] bg-[color:var(--c-bg)] px-6 pb-12 pt-8 lg:mt-0 lg:w-full lg:flex-none lg:rounded-none lg:bg-transparent lg:py-12">
          <div className="mx-auto w-full max-w-md">{children}</div>
        </div>
      </main>
    </div>
  );
}
