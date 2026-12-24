import Link from "next/link";
import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { safeNext } from "@/lib/utils";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; erro?: string; confirmado?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <h1 className="font-display text-3xl sm:text-4xl">Entrar na sua conta</h1>
      <p className="mb-7 mt-2 text-sm text-muted">Acesse seu painel de imóveis e clientes.</p>
      <LoginForm next={safeNext(sp.next)} invalidLink={sp.erro === "link-invalido"} confirmed={sp.confirmado === "1"} googleError={sp.erro === "google"} />
      <p className="mt-8 text-center text-sm text-muted">
        Ainda não tem conta? <Link href="/cadastro" className="font-semibold text-ink underline hover:text-gold-dark">Criar conta</Link>
      </p>
    </>
  );
}
