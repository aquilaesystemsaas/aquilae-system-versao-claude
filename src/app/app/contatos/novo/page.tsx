import Link from "next/link";
import { getWorkspace } from "@/lib/workspace";
import { ContactForm } from "@/components/crm/contact-form";

export const metadata = { title: "Novo contato" };

export default async function NewContactPage() {
  await getWorkspace();
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/app/contatos" className="text-sm text-muted underline">← Voltar aos contatos</Link>
      <h1 className="mt-3 font-display text-3xl">Novo contato</h1>
      <div className="mt-6 rounded-2xl border border-line bg-white p-4 sm:p-6"><ContactForm submitLabel="Cadastrar contato" /></div>
    </div>
  );
}
