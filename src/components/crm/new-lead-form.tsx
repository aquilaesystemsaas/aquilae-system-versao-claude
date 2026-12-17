"use client";

import { useActionState } from "react";
import { createLead } from "@/app/app/leads/actions";
import { FormFeedback } from "@/components/form-feedback";
import { SubmitButton } from "@/components/submit-button";
import { interests } from "@/lib/crm";

export function NewLeadForm({ sources }: { sources: { key: string; name: string }[] }) {
  const [state, action] = useActionState(createLead, undefined);
  return (
    <form action={action} className="space-y-5 rounded-2xl border border-line bg-white p-4 sm:p-6">
      <div className="space-y-1.5">
        <label htmlFor="nl-name" className="text-sm font-medium">Nome</label>
        <input id="nl-name" name="name" required maxLength={200} autoComplete="off" className="field" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="nl-phone" className="text-sm font-medium">WhatsApp / telefone</label>
          <input id="nl-phone" name="phone" type="tel" inputMode="tel" maxLength={30} autoComplete="off" className="field" placeholder="(11) 91234-5678" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="nl-email" className="text-sm font-medium">E-mail</label>
          <input id="nl-email" name="email" type="email" maxLength={254} autoComplete="off" className="field" />
        </div>
      </div>
      <p className="-mt-2 text-xs text-muted">Informe ao menos um: telefone/WhatsApp ou e-mail.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="nl-int" className="text-sm font-medium">O que procura</label>
          <select id="nl-int" name="interest" defaultValue="buy" className="field">{Object.entries(interests).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="nl-src" className="text-sm font-medium">De onde veio</label>
          <select id="nl-src" name="source" defaultValue="manual" className="field">{sources.map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}</select>
        </div>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="nl-msg" className="text-sm font-medium">Observações <span className="font-normal text-muted">(opcional)</span></label>
        <textarea id="nl-msg" name="message" rows={3} maxLength={5000} className="field" placeholder="O que ele pediu, orçamento, região..." />
      </div>
      <FormFeedback state={state} />
      <SubmitButton pending="Salvando...">Cadastrar lead</SubmitButton>
    </form>
  );
}
