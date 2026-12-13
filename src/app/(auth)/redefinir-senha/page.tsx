import Link from "next/link";
import type { Metadata } from "next";
import { NewPasswordForm } from "@/components/simple-forms";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Nova senha" };

export default async function RedefinirSenhaPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <>
        <h1 className="font-display text-4xl">Link expirado</h1>
        <p className="mb-8 mt-2 text-sm text-muted">Esse link não é mais válido. Peça um novo para continuar.</p>
        <Link href="/recuperar-senha" className="btn btn-dark">Pedir novo link</Link>
      </>
    );
  }
  return (
    <>
      <h1 className="font-display text-4xl">Crie uma nova senha</h1>
      <p className="mb-8 mt-2 text-sm text-muted">Use pelo menos 8 caracteres.</p>
      <NewPasswordForm />
    </>
  );
}
