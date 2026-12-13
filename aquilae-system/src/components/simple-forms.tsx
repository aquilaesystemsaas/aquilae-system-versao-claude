"use client";
import { useActionState } from "react";
import { requestPasswordReset, updatePassword } from "@/app/(auth)/actions";
import { SubmitButton } from "./submit-button";
import { FormFeedback } from "./form-feedback";

export function RecoverForm() {
  const [state, action] = useActionState(requestPasswordReset, undefined);
  return (
    <form action={action} className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium">E-mail da conta</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field" />
      </div>
      <FormFeedback state={state} />
      <SubmitButton pending="Enviando...">Enviar link</SubmitButton>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action] = useActionState(updatePassword, undefined);
  return (
    <form action={action} className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="password" className="text-sm font-medium">Nova senha</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="field" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="confirm" className="text-sm font-medium">Confirmar nova senha</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required className="field" />
      </div>
      <FormFeedback state={state} />
      <SubmitButton pending="Salvando...">Salvar nova senha</SubmitButton>
    </form>
  );
}
