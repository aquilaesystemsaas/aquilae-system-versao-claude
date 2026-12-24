"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "@/app/(auth)/actions";
import { SubmitButton } from "./submit-button";
import { FormFeedback } from "./form-feedback";
import { GoogleButton, OrDivider } from "./google-button";
import { LastUsedBadge } from "./last-used";
import { rememberLogin } from "@/lib/last-login";

export function LoginForm({ next, invalidLink, confirmed, googleError }: { next: string; invalidLink: boolean; confirmed?: boolean; googleError?: boolean }) {
  const [state, action] = useActionState(signIn, undefined);
  return (
    <>
    {googleError && <p role="alert" className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">Não foi possível entrar com o Google. Tente de novo ou use seu e-mail e senha.</p>}
    <GoogleButton next={next} />
    <OrDivider>entrar com e-mail <LastUsedBadge method="email" /></OrDivider>
    <form action={action} onSubmit={() => rememberLogin("email")} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      {confirmed && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">E-mail confirmado com sucesso! Entre com seu e-mail e senha.</p>}
      {invalidLink && <p role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">Se você acabou de confirmar seu e-mail, sua conta já está ativa. Entre com seu e-mail e senha.</p>}
      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field" />
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="text-sm font-medium">Senha</label>
          <Link href="/recuperar-senha" className="text-sm text-gold-dark underline">Esqueci minha senha</Link>
        </div>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
      </div>
      <FormFeedback state={state} />
      <SubmitButton pending="Entrando...">Entrar</SubmitButton>
    </form>
    </>
  );
}
