"use client";

import { useActionState } from "react";
import { submitPrivacyRequest } from "@/app/privacidade/solicitacao/actions";
import { safe } from "@/lib/act";
import { SubmitButton } from "./submit-button";
import { FormFeedback } from "./form-feedback";
import { ActionForm } from "@/components/ui/action-form";

const send = safe(submitPrivacyRequest, "Não deu para enviar. Confira a internet e tente de novo.");

export function PrivacyRequestForm() {
  const [state, action] = useActionState(send, undefined);
  if (state?.message) return <div role="status" className="panel px-6 py-10 text-center"><p className="text-xl font-semibold tracking-[-0.025em] text-tx">Pedido enviado</p><p className="mx-auto mt-1 max-w-sm text-tx2">{state.message}</p></div>;
  return (
    <ActionForm action={action} className="panel space-y-4 p-5 md:p-6">
      <div>
        <label htmlFor="name" className="lbl">Nome</label>
        <input id="name" name="name" autoComplete="name" required minLength={2} maxLength={200} className="field" />
      </div>
      <div>
        <label htmlFor="email" className="lbl">E-mail para resposta</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field" />
      </div>
      <div>
        <label htmlFor="kind" className="lbl">O que você precisa?</label>
        <select id="kind" name="kind" required className="field" defaultValue="">
          <option value="" disabled>Escolher</option>
          <option value="access">Acessar meus dados</option>
          <option value="correction">Corrigir meus dados</option>
          <option value="deletion">Excluir meus dados</option>
          <option value="portability">Receber uma cópia dos meus dados</option>
          <option value="revoke_consent">Revogar um consentimento</option>
          <option value="info">Saber com quem meus dados foram compartilhados</option>
          <option value="other">Outro assunto</option>
        </select>
      </div>
      <div>
        <label htmlFor="message" className="lbl">Detalhes, se quiser</label>
        <textarea id="message" name="message" rows={4} maxLength={2000} className="field" />
      </div>
      <div className="hidden" aria-hidden="true"><label>Não preencha<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <FormFeedback state={state} />
      <SubmitButton pending="Enviando">Enviar pedido</SubmitButton>
    </ActionForm>
  );
}
