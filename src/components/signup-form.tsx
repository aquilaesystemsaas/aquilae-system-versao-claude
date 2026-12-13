"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signUp } from "@/app/(auth)/actions";
import { SubmitButton } from "./submit-button";
import { FormFeedback } from "./form-feedback";

export function SignupForm({ plan, period }: { plan: string; period: string }) {
  const [state, action] = useActionState(signUp, undefined);
  const done = Boolean(state?.message);
  return (
    <form action={action} className="space-y-4">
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
          <label htmlFor="phone" className="text-sm font-medium">Telefone</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className="field" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="whatsapp" className="text-sm font-medium">WhatsApp</label>
          <input id="whatsapp" name="whatsapp" type="tel" className="field" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium">Senha</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="field" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="confirm" className="text-sm font-medium">Confirmar senha</label>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required className="field" />
        </div>
      </div>
      <label className="flex items-start gap-3 text-sm text-muted">
        <input type="checkbox" name="terms" className="mt-1 h-4 w-4 accent-[#B58B43]" />
        <span>Li e aceito os <Link href="/termos" className="text-ink underline">termos de uso</Link> e a <Link href="/privacidade" className="text-ink underline">política de privacidade</Link>.</span>
      </label>
      <FormFeedback state={state} />
      {!done && <SubmitButton pending="Criando conta...">Criar conta</SubmitButton>}
    </form>
  );
}
