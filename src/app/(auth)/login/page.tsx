import Link from "next/link";
import type { Metadata } from "next";
import { GoogleButton } from "@/components/google-button";
import { EmailLoginButton } from "@/components/email-login-button";
import { safeNext } from "@/lib/utils";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; erro?: string; confirmado?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  return (
    <>
      <h1 className="text-center font-display text-3xl sm:text-4xl">Entrar na sua conta</h1>
      <p className="mt-2 text-center text-muted">Acesse seu painel de imóveis e clientes.</p>

      {sp.confirmado === "1" && <p role="status" className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-center text-sm text-emerald-900">E-mail confirmado com sucesso! Agora é só entrar com seu e-mail e senha.</p>}
      {sp.erro === "link-invalido" && <p role="alert" className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-center text-sm text-amber-900">Se você acabou de confirmar seu e-mail, sua conta já está ativa. Entre com seu e-mail e senha.</p>}
      {sp.erro === "google" && <p role="alert" className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-center text-sm text-amber-900">Não foi possível entrar com o Google. Tente de novo ou use seu e-mail e senha.</p>}

      <div className="mt-9 space-y-5">
        <GoogleButton next={next} label="Entrar com Google" />
        <EmailLoginButton next={next} />
      </div>

      <div className="mt-10 border-t border-hair pt-8 text-center">
        <p className="text-muted">Ainda não tem conta?</p>
        <Link href="/cadastro" className="mt-1 inline-flex min-h-11 items-center text-lg font-bold text-accent underline underline-offset-4">Criar conta</Link>
      </div>
    </>
  );
}
