import type { Metadata } from "next";
import Link from "next/link";
import { City } from "@/components/city";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "Página não encontrada", robots: { index: false } };

export default function NotFound() {
  return (
    <main id="conteudo" className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-band px-6 text-tx">
      <City veil="lost" />
      <Link href="/" aria-label="Aquilae, página inicial" className="w-fit py-6"><Logo height={42} /></Link>
      <div className="m-auto max-w-md pb-24 text-center"><div className="veu">
        <h1 className="font-display text-[2.25rem] leading-[2.625rem]">Esta página não existe</h1>
        <p className="mt-3 text-tx2">O endereço pode ter mudado ou o conteúdo saiu do ar.</p>
        <Link href="/" className="btn btn-gold mt-7">Ir para o início</Link>
      </div></div>
    </main>
  );
}
