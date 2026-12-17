"use client";

import { useActionState } from "react";
import { saveContact } from "@/app/app/contatos/actions";
import { FormFeedback } from "@/components/form-feedback";
import { SubmitButton } from "@/components/submit-button";
import { contactKinds } from "@/lib/crm";

export type ContactValues = {
  id?: string; full_name: string; kind: string; phone: string; whatsapp: string; email: string; birth_date: string; city: string; state: string; tags: string; notes: string;
};
export const emptyContact: ContactValues = { full_name: "", kind: "client", phone: "", whatsapp: "", email: "", birth_date: "", city: "", state: "", tags: "", notes: "" };

export function ContactForm({ v = emptyContact, submitLabel = "Salvar contato" }: { v?: ContactValues; submitLabel?: string }) {
  const [state, action] = useActionState(saveContact, undefined);
  return (
    <form action={action} className="space-y-5">
      {v.id && <input type="hidden" name="id" value={v.id} />}
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <div className="space-y-1.5">
          <label htmlFor="ct-name" className="text-sm font-medium">Nome</label>
          <input id="ct-name" name="full_name" required maxLength={200} defaultValue={v.full_name} autoComplete="off" className="field" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ct-kind" className="text-sm font-medium">Tipo</label>
          <select id="ct-kind" name="kind" defaultValue={v.kind} className="field">{Object.entries(contactKinds).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor="ct-ph" className="text-sm font-medium">Telefone</label>
          <input id="ct-ph" name="phone" type="tel" inputMode="tel" maxLength={30} defaultValue={v.phone} autoComplete="off" className="field" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ct-wa" className="text-sm font-medium">WhatsApp</label>
          <input id="ct-wa" name="whatsapp" type="tel" inputMode="tel" maxLength={30} defaultValue={v.whatsapp} autoComplete="off" className="field" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ct-em" className="text-sm font-medium">E-mail</label>
          <input id="ct-em" name="email" type="email" maxLength={254} defaultValue={v.email} autoComplete="off" className="field" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_6rem_12rem]">
        <div className="space-y-1.5">
          <label htmlFor="ct-ci" className="text-sm font-medium">Cidade</label>
          <input id="ct-ci" name="city" maxLength={120} defaultValue={v.city} className="field" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ct-uf" className="text-sm font-medium">UF</label>
          <input id="ct-uf" name="state" maxLength={2} defaultValue={v.state} autoCapitalize="characters" className="field uppercase" placeholder="SP" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ct-bd" className="text-sm font-medium">Nascimento <span className="font-normal text-muted">(opcional)</span></label>
          <input id="ct-bd" name="birth_date" type="date" defaultValue={v.birth_date} className="field" />
        </div>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="ct-tg" className="text-sm font-medium">Etiquetas <span className="font-normal text-muted">(separe por vírgula)</span></label>
        <input id="ct-tg" name="tags" maxLength={300} defaultValue={v.tags} className="field" placeholder="Ex.: investidor, primeira casa, indicação do João" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="ct-nt" className="text-sm font-medium">Anotações (só você vê)</label>
        <textarea id="ct-nt" name="notes" rows={4} maxLength={5000} defaultValue={v.notes} className="field" />
      </div>
      <FormFeedback state={state} />
      <SubmitButton pending="Salvando...">{submitLabel}</SubmitButton>
    </form>
  );
}
