import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { PrivacyRequestForm } from "@/components/privacy-request-form";

export const metadata: Metadata = { title: "Solicitação sobre dados pessoais" };

export default function Page() {
  return (
    <LegalPage title="Solicitação sobre dados pessoais">
      <p>Use este formulário para exercer seus direitos previstos na LGPD, como acessar, corrigir, portar ou excluir seus dados. Pedimos apenas o necessário para identificar e responder à sua solicitação. Respondemos em até 15 dias.</p>
      <PrivacyRequestForm />
    </LegalPage>
  );
}
