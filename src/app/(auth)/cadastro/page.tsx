import Link from "next/link";
import type { Metadata } from "next";
import { SignupForm } from "@/components/signup-form";
import { GoogleButton, OrDivider } from "@/components/google-button";

export const metadata: Metadata = { title: "Criar conta" };

export default async function CadastroPage({ searchParams }: { searchParams: Promise<{ plano?: string; periodo?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <h1 className="text-center font-display text-3xl sm:text-4xl">Crie sua conta</h1>
      <p className="mb-7 mt-2 text-center text-muted">Leva menos de dois minutos. Comece pelo Google ou use seu e-mail.</p>
      <GoogleButton label="Cadastrar com Google" />
      <OrDivider>ou cadastre com e-mail</OrDivider>
      <SignupForm plan={sp.plano ?? ""} period={sp.periodo ?? "mensal"} />
      <p className="mt-8 text-center text-sm text-muted">
        Já tem conta? <Link href="/login" className="font-semibold text-accent underline underline-offset-4">Entrar</Link>
      </p>
    </>
  );
}
