"use client";
import { useActionState } from "react";
import { PasswordField } from "./password-field";
import { requestPasswordReset, updatePassword } from "@/app/(auth)/actions";
import { safe } from "@/lib/act";
import { SubmitButton } from "./submit-button";
import { FormFeedback } from "./form-feedback";
import { ActionForm } from "@/components/ui/action-form";

const sendReset = safe(requestPasswordReset, "Não deu para enviar. Confira a internet e tente de novo.");
const sendPassword = safe(updatePassword);

export function RecoverForm() {
  const [state, action] = useActionState(sendReset, undefined);
  return (
    <ActionForm action={action} className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium">E-mail da conta</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field" />
      </div>
      <FormFeedback state={state} />
      <SubmitButton pending="Enviando">Enviar link</SubmitButton>
    </ActionForm>
  );
}

export function NewPasswordForm() {
  const [state, action] = useActionState(sendPassword, undefined);
  return (
    <ActionForm action={action} className="space-y-5">
      <PasswordField label="Nova senha" />
      <div className="space-y-1.5">
        <label htmlFor="confirm" className="text-sm font-medium">Confirmar nova senha</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={10} required className="field" />
      </div>
      <FormFeedback state={state} />
      <SubmitButton pending="Salvando">Salvar nova senha</SubmitButton>
    </ActionForm>
  );
}
