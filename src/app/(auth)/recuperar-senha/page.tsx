import Link from "next/link";
import type { Metadata } from "next";
import { RecoverForm } from "@/components/simple-forms";

export const metadata: Metadata = { title: "Recuperar senha" };

export default function RecuperarSenhaPage() {
  return (
    <>
      <h1 className="font-display text-4xl">Recuperar senha</h1>
      <p className="mb-8 mt-2 text-sm text-muted">Informe seu e-mail e enviaremos um link para criar uma nova senha.</p>
      <RecoverForm />
      <p className="mt-8 text-center text-sm text-muted"><Link href="/login" className="font-semibold text-ink hover:text-gold">Voltar para o login</Link></p>
    </>
  );
}
