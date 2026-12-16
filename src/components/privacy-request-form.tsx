"use client";

import { useActionState } from "react";
import { submitPrivacyRequest } from "@/app/privacidade/solicitacao/actions";
import { SubmitButton } from "./submit-button";
import { FormFeedback } from "./form-feedback";

export function PrivacyRequestForm() {
  const [state, action] = useActionState(submitPrivacyRequest, undefined);
  return (
    <form action={action} className="space-y-4 rounded-2xl border border-line bg-white p-6">
      <div className="space-y-1.5">
        <label htmlFor="name" className="text-sm font-medium">Nome</label>
        <input id="name" name="name" autoComplete="name" required minLength={2} maxLength={200} className="field" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium">E-mail para resposta</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="kind" className="text-sm font-medium">O que você precisa?</label>
        <select id="kind" name="kind" required className="field" defaultValue="">
          <option value="" disabled>Selecione</option>
          <option value="access">Acessar meus dados</option>
          <option value="correction">Corrigir meus dados</option>
          <option value="deletion">Excluir meus dados</option>
          <option value="portability">Receber uma cópia (portabilidade)</option>
          <option value="revoke_consent">Revogar um consentimento</option>
          <option value="info">Saber com quem meus dados foram compartilhados</option>
          <option value="other">Outro assunto</option>
        </select>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="message" className="text-sm font-medium">Detalhes (opcional)</label>
        <textarea id="message" name="message" rows={4} maxLength={2000} className="field" />
      </div>
      <div className="hidden" aria-hidden="true"><label>Não preencha<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <FormFeedback state={state} />
      <SubmitButton pending="Enviando...">Enviar solicitação</SubmitButton>
    </form>
  );
}
