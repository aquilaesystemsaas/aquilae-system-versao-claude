"use client";
import Link from "next/link";
import { PasswordField } from "./password-field";
import { useActionState } from "react";
import { signUp } from "@/app/(auth)/actions";
import { safe } from "@/lib/act";
import { SubmitButton } from "./submit-button";
import { FormFeedback } from "./form-feedback";
import { rememberTry } from "@/lib/last-login";
import { ActionForm } from "@/components/ui/action-form";

const send = safe(signUp, "Não deu para criar a conta. Confira a internet e tente de novo.");

export function SignupForm({ plan, period }: { plan: string; period: string }) {
  const [state, action] = useActionState(send, undefined);
  const done = Boolean(state?.message);
  return (
    <ActionForm action={action} onSubmit={() => rememberTry("email")} className="space-y-4">
      <input type="hidden" name="plano" value={plan} />
      <input type="hidden" name="periodo" value={period} />
      <div className="space-y-1.5">
        <label htmlFor="full_name" className="text-sm font-medium">Nome completo</label>
        <input id="full_name" name="full_name" autoComplete="name" required className="field" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="phone" className="text-sm font-medium">Telefone <span className="font-normal text-muted">(opcional)</span></label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className="field" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="whatsapp" className="text-sm font-medium">WhatsApp <span className="font-normal text-muted">(opcional)</span></label>
          <input id="whatsapp" name="whatsapp" type="tel" className="field" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <PasswordField />
        <div className="space-y-1.5">
          <label htmlFor="confirm" className="text-sm font-medium">Confirmar senha</label>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={10} required className="field" />
        </div>
      </div>
      <label className="flex items-start gap-3 text-sm text-[color:var(--c-t1)]">
        <input type="checkbox" name="terms" required className="mt-0.5 h-5 w-5 flex-none accent-[#CFB677]" />
        <span>Li e aceito os <Link href="/termos" className="font-medium underline">termos de uso</Link> e a <Link href="/privacidade" className="font-medium underline">política de privacidade</Link>.</span>
      </label>
      <label className="flex items-start gap-3 text-sm text-[color:var(--c-t1)]">
        <input type="checkbox" name="marketing" className="mt-0.5 h-5 w-5 flex-none accent-[#CFB677]" />
        <span>Quero receber novidades e dicas da Aquilae por e-mail <span className="text-muted">(opcional)</span>.</span>
      </label>
      <FormFeedback state={state} />
      {!done && <SubmitButton pending="Criando conta">Criar conta</SubmitButton>}
    </ActionForm>
  );
}
