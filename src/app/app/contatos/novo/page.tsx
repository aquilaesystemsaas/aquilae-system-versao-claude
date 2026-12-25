import { ContactForm } from "@/components/crm/contact-form";
import { PageHead } from "@/components/ui/page";
import { getWorkspace } from "@/lib/workspace";

export const metadata = { title: "Novo contato" };

export default async function NewContactPage() {
  await getWorkspace();
  return <div className="narrow"><PageHead back={{ href: "/app/contatos", label: "Contatos" }} title="Novo contato" note="Só o nome é obrigatório." /><ContactForm submitLabel="Cadastrar contato" /></div>;
}
