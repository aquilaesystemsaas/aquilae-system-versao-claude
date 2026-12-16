import Link from "next/link";
import type { Metadata } from "next";
import { RecoverForm } from "@/components/simple-forms";

export const metadata: Metadata = { title: "Recuperar senha" };

export default async function RecuperarSenhaPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <h1 className="font-display text-4xl">Recuperar senha</h1>
      <p className="mb-8 mt-2 text-sm text-muted">Informe seu e-mail e enviaremos um link para criar uma nova senha.</p>
      {sp.erro === "link-expirado" && <p role="alert" className="mb-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">Esse link expirou ou foi aberto em outro navegador. Peça um novo link abaixo e abra-o no mesmo navegador.</p>}
      <RecoverForm />
      <p className="mt-8 text-center text-sm text-muted"><Link href="/login" className="font-semibold text-ink underline hover:text-gold-dark">Voltar para o login</Link></p>
    </>
  );
}
