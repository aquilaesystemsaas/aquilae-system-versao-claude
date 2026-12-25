"use client";
import Link from "next/link";
import { useActionState } from "react";
import { acceptTerms } from "@/app/(auth)/actions";
import { safe } from "@/lib/act";
import { SubmitButton } from "./submit-button";
import { FormFeedback } from "./form-feedback";
import { ActionForm } from "@/components/ui/action-form";

const send = safe(acceptTerms);

export function AcceptTermsForm({ next }: { next: string }) {
  const [state, action] = useActionState(send, undefined);
  return (
    <ActionForm action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="flex items-start gap-3 text-sm text-[color:var(--c-t1)]">
        <input type="checkbox" name="terms" required className="mt-1 h-5 w-5 accent-[#CFB677]" />
        <span>Li e aceito os <Link href="/termos" target="_blank" className="font-medium underline">termos de uso</Link> e a <Link href="/privacidade" target="_blank" className="font-medium underline">política de privacidade</Link>.</span>
      </label>
      <label className="flex items-start gap-3 text-sm text-[color:var(--c-t1)]">
        <input type="checkbox" name="marketing" className="mt-1 h-5 w-5 accent-[#CFB677]" />
        <span>Quero receber novidades e dicas da Aquilae por e-mail <span className="text-muted">(opcional)</span>.</span>
      </label>
      <FormFeedback state={state} />
      <SubmitButton pending="Salvando">Continuar para o painel</SubmitButton>
    </ActionForm>
  );
}
