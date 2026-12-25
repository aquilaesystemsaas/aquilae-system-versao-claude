"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "@/app/(auth)/actions";
import { safe } from "@/lib/act";
import { SubmitButton } from "./submit-button";
import { FormFeedback } from "./form-feedback";
import { rememberTry } from "@/lib/last-login";
import { ActionForm } from "@/components/ui/action-form";

const enter = safe(signIn, "Não deu para entrar. Confira a internet e tente de novo.");

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(enter, undefined);
  return (
    <ActionForm action={action} onSubmit={() => rememberTry("email")} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required className="field" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="password" className="text-sm font-medium">Senha</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
      </div>
      <FormFeedback state={state} />
      <SubmitButton pending="Entrando">Entrar</SubmitButton>
      <p className="text-center"><Link href="/recuperar-senha" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">Esqueci minha senha</Link></p>
    </ActionForm>
  );
}
