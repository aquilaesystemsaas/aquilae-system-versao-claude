import Link from "next/link";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-paper lg:flex">
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-gold/15 blur-3xl" aria-hidden="true" />
        <Link href="/" aria-label="Voltar ao início"><Logo height={64} /></Link>
        <p className="relative max-w-sm font-display text-4xl leading-tight">Um endereço profissional para cada imóvel que você vende.</p>
      </aside>
      <main id="conteudo" className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-10 inline-flex rounded-2xl bg-ink px-5 py-3 lg:hidden" aria-label="Voltar ao início"><Logo height={36} /></Link>
          {children}
        </div>
      </main>
    </div>
  );
}
