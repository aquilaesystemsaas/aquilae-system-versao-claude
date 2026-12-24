import Link from "next/link";
import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { safeNext } from "@/lib/utils";

export const metadata: Metadata = { title: "Entrar com e-mail" };

export default async function LoginEmailPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  return (
    <>
      <h1 className="text-center font-display text-3xl sm:text-4xl">Entrar com e-mail</h1>
      <p className="mb-8 mt-2 text-center text-muted">Use o e-mail e a senha da sua conta.</p>
      <LoginForm next={next} />
      <p className="mt-3 text-center">
        <Link href={next === "/app" ? "/login" : `/login?next=${encodeURIComponent(next)}`} className="inline-flex min-h-11 items-center text-sm text-muted underline-offset-4 hover:underline">Voltar para as opções de entrada</Link>
      </p>
    </>
  );
}
