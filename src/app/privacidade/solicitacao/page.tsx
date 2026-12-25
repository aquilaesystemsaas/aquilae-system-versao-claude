import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { PrivacyRequestForm } from "@/components/privacy-request-form";

export const metadata: Metadata = { title: "Solicitação sobre dados pessoais" };

export default function Page() {
  return (
    <LegalPage title="Seus dados pessoais" note="Respondemos em até 15 dias.">
      <p>Peça para ver, corrigir, levar ou apagar seus dados. São direitos seus pela LGPD, e pedimos só o necessário para responder.</p>
      <PrivacyRequestForm />
    </LegalPage>
  );
}
