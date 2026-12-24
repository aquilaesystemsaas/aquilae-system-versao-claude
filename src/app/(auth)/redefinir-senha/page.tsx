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
        <h1 className="text-center font-display text-3xl sm:text-4xl">Link expirado</h1>
        <p className="mb-8 mt-2 text-center text-muted">Esse link não é mais válido. Peça um novo para continuar.</p>
        <Link href="/recuperar-senha" className="btn btn-gold w-full">Pedir novo link</Link>
      </>
    );
  }
  return (
    <>
      <h1 className="text-center font-display text-3xl sm:text-4xl">Crie uma nova senha</h1>
      <p className="mb-8 mt-2 text-center text-muted">Use pelo menos 10 caracteres.</p>
      <NewPasswordForm />
    </>
  );
}
