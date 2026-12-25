"use client";

import { useActionState } from "react";
import { createLead } from "@/app/app/leads/actions";
import { safe } from "@/lib/act";
import { FormFeedback } from "@/components/form-feedback";
import { SubmitButton } from "@/components/submit-button";
import { interests } from "@/lib/crm";
import { ActionForm } from "@/components/ui/action-form";

const send = safe(createLead);

export function NewLeadForm({ sources }: { sources: { key: string; name: string }[] }) {
  const [state, action] = useActionState(send, undefined);
  return (
    <ActionForm action={action} className="space-y-5">
      <div>
        <label htmlFor="nl-name" className="lbl">Nome</label>
        <input id="nl-name" name="name" required maxLength={200} autoComplete="off" className="field" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="nl-phone" className="lbl">WhatsApp</label>
          <input id="nl-phone" name="phone" type="tel" inputMode="tel" maxLength={30} autoComplete="off" className="field" placeholder="(11) 91234-5678" />
        </div>
        <div>
          <label htmlFor="nl-email" className="lbl">E-mail</label>
          <input id="nl-email" name="email" type="email" maxLength={254} autoComplete="off" className="field" />
        </div>
      </div>
      <p className="hint !mt-1.5">Basta um dos dois: WhatsApp ou e-mail.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="nl-int" className="lbl">O que procura</label>
          <select id="nl-int" name="interest" defaultValue="buy" className="field">{Object.entries(interests).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </div>
        <div>
          <label htmlFor="nl-src" className="lbl">De onde veio</label>
          <select id="nl-src" name="source" defaultValue="manual" className="field">{sources.map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}</select>
        </div>
      </div>
      <div>
        <label htmlFor="nl-msg" className="lbl">Observações <span className="font-normal">(opcional)</span></label>
        <textarea id="nl-msg" name="message" rows={3} maxLength={5000} className="field" placeholder="O que ele pediu, orçamento, região..." />
      </div>
      <FormFeedback state={state} />
      <SubmitButton pending="Salvando">Cadastrar lead</SubmitButton>
    </ActionForm>
  );
}
