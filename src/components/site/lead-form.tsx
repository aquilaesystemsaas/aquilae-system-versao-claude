"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { submitLead } from "@/app/s/[slug]/actions";
import { Turnstile } from "./turnstile";

type State = { error?: string; message?: string } | undefined;

export function LeadForm({ slug, base, propertyId, propertyCode, title = "Fale com o corretor" }: {
  slug: string; base: string; propertyId?: string; propertyCode?: string; title?: string;
}) {
  const [state, action, pending] = useActionState<State, FormData>(submitLead, undefined);
  const [started] = useState(() => Date.now());
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.message) ref.current?.reset(); }, [state]);
  const id = propertyId ?? "geral";

  return (
    <form ref={ref} action={action} className="space-y-4 rounded-2xl border border-black/10 bg-white p-6 shadow-sm" aria-labelledby={`lf-${id}`}>
      <h2 id={`lf-${id}`} className="font-display text-2xl font-semibold">{title}</h2>
      <input type="hidden" name="slug" value={slug} />
      {propertyId && <input type="hidden" name="property_id" value={propertyId} />}
      <input type="hidden" name="started" value={started} />
      <div className="hidden" aria-hidden="true"><label>Não preencha<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      <div className="space-y-1.5">
        <label htmlFor={`n-${id}`} className="text-sm font-medium">Seu nome</label>
        <input id={`n-${id}`} name="name" required minLength={2} maxLength={120} autoComplete="name" className="field" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor={`w-${id}`} className="text-sm font-medium">WhatsApp / telefone</label>
          <input id={`w-${id}`} name="phone" type="tel" autoComplete="tel" className="field" aria-describedby={`h-${id}`} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`e-${id}`} className="text-sm font-medium">E-mail</label>
          <input id={`e-${id}`} name="email" type="email" autoComplete="email" className="field" aria-describedby={`h-${id}`} />
        </div>
      </div>
      <p id={`h-${id}`} className="-mt-2 text-sm text-stone-700">Informe ao menos um: WhatsApp/telefone ou e-mail.</p>
      <div className="space-y-1.5">
        <label htmlFor={`m-${id}`} className="text-sm font-medium">Mensagem <span className="font-normal text-stone-700">(opcional)</span></label>
        <textarea id={`m-${id}`} name="message" rows={3} maxLength={1000} className="field" defaultValue={propertyCode ? `Tenho interesse no imóvel ${propertyCode}.` : ""} />
      </div>

      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-[var(--st)]" />
        <span>Concordo em ser contatado(a) sobre este assunto e que meus dados sejam tratados conforme a <Link href={`${base}/politica-de-privacidade`} className="font-medium underline" target="_blank">política de privacidade</Link>.</span>
      </label>
      <Turnstile />
      <div aria-live="polite">
        {state?.error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
        {state?.message && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{state.message}</p>}
      </div>
      <button type="submit" disabled={pending} className="w-full rounded-full bg-[var(--sa)] text-[var(--sa-fg)] px-6 py-3.5 font-semibold  disabled:opacity-60">{pending ? "Enviando..." : "Enviar mensagem"}</button>
    </form>
  );
}
