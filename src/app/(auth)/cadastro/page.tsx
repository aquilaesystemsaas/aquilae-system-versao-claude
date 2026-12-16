import Link from "next/link";
import type { Metadata } from "next";
import { SignupForm } from "@/components/signup-form";

export const metadata: Metadata = { title: "Criar conta" };

export default async function CadastroPage({ searchParams }: { searchParams: Promise<{ plano?: string; periodo?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <h1 className="font-display text-4xl">Crie sua conta</h1>
      <p className="mb-8 mt-2 text-sm text-muted">Leva menos de dois minutos. Você confirma o e-mail e já pode entrar.</p>
      <SignupForm plan={sp.plano ?? ""} period={sp.periodo ?? "mensal"} />
      <p className="mt-8 text-center text-sm text-muted">
        Já tem conta? <Link href="/login" className="font-semibold text-ink underline hover:text-gold-dark">Entrar</Link>
      </p>
    </>
  );
}
