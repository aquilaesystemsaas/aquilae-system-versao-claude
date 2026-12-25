"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { submitLead } from "@/app/s/[slug]/actions";
import { safe } from "@/lib/act";
import { CheckIcon } from "../icons";
import { Turnstile } from "./turnstile";
import { ActionForm } from "@/components/ui/action-form";

const send = safe(submitLead, "Não deu para enviar. Confira a internet e tente de novo.");

type State = { error?: string; message?: string } | undefined;

export function LeadForm({ slug, base, propertyId, propertyCode, title = "Deixe seu recado" }: { slug: string; base: string; propertyId?: string; propertyCode?: string; title?: string }) {
  const [state, action, pending] = useActionState<State, FormData>(send, undefined);
  const [started] = useState(() => Date.now());
  const id = propertyId ?? "geral";
  if (state?.message) return <div role="status" className="panel px-6 py-10 text-center"><span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[color:var(--c-green-bg)] text-[color:var(--c-green-tx)]"><CheckIcon size={26} strokeWidth={2.2} /></span><p className="text-xl font-semibold tracking-[-0.025em]">Recado enviado</p><p className="mx-auto mt-1 max-w-sm text-tx2">{state.message}</p></div>;
  return (
    <ActionForm action={action} className="panel space-y-4 p-5 text-tx md:p-6" aria-labelledby={`lf-${id}`}>
      <h2 id={`lf-${id}`} className="text-[1.375rem] leading-7">{title}</h2>
      <input type="hidden" name="slug" value={slug} />
      {propertyId && <input type="hidden" name="property_id" value={propertyId} />}
      <input type="hidden" name="started" value={started} />
      <div className="hidden" aria-hidden="true"><label>Não preencha<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div><label htmlFor={`n-${id}`} className="lbl">Seu nome</label><input id={`n-${id}`} name="name" required minLength={2} maxLength={120} autoComplete="name" className="field" /></div>
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,11.5rem),1fr))]">
        <div><label htmlFor={`w-${id}`} className="lbl">WhatsApp</label><input id={`w-${id}`} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(11) 91234-5678" className="field" aria-describedby={`h-${id}`} /></div>
        <div><label htmlFor={`e-${id}`} className="lbl">E-mail</label><input id={`e-${id}`} name="email" type="email" autoComplete="email" className="field" aria-describedby={`h-${id}`} /></div>
      </div>
      <p id={`h-${id}`} className="hint !mt-1.5">Basta um dos dois.</p>
      <div><label htmlFor={`m-${id}`} className="lbl">Mensagem</label><textarea id={`m-${id}`} name="message" rows={3} maxLength={1000} className="field" placeholder="O que você procura?" defaultValue={propertyCode ? `Tenho interesse no imóvel ${propertyCode}.` : ""} /></div>
      <label className="flex items-start gap-3 text-sm leading-5 text-tx2"><input type="checkbox" name="consent" required className="mt-0.5 h-5 w-5 flex-none accent-[var(--sa)]" /><span>Aceito ser contatado sobre este assunto, conforme a <Link href={`${base}/politica-de-privacidade`} className="font-semibold text-tx underline underline-offset-2" target="_blank">política de privacidade</Link>.</span></label>
      <Turnstile />
      <div aria-live="polite">{state?.error && <p role="alert" className="rounded-2xl bg-[color:var(--c-red-bg)] px-4 py-3 text-sm font-semibold text-[color:var(--c-red-tx)]">{state.error}</p>}</div>
      <button type="submit" disabled={pending} className="btn st-btn w-full">{pending && <span className="spin" />}{pending ? "Enviando" : "Enviar"}</button>
    </ActionForm>
  );
}
