"use client";

import { useActionState } from "react";
import { saveContact } from "@/app/app/contatos/actions";
import { safe } from "@/lib/act";
import { FormFeedback } from "@/components/form-feedback";
import { useSaved } from "@/components/ui/edit-sheet";
import { SubmitButton } from "@/components/submit-button";
import { contactKinds } from "@/lib/crm";
import { ActionForm } from "@/components/ui/action-form";
import { GrowField } from "../ui/grow";

const send = safe(saveContact);

export type ContactValues = {
  id?: string; full_name: string; kind: string; phone: string; whatsapp: string; email: string; birth_date: string; city: string; state: string; tags: string; notes: string;
};
export const emptyContact: ContactValues = { full_name: "", kind: "client", phone: "", whatsapp: "", email: "", birth_date: "", city: "", state: "", tags: "", notes: "" };

export function ContactForm({ v = emptyContact, submitLabel = "Salvar contato" }: { v?: ContactValues; submitLabel?: string }) {
  const [state, action] = useActionState(send, undefined);
  useSaved(state);
  return (
    <ActionForm action={action} className="space-y-5">
      {v.id && <input type="hidden" name="id" value={v.id} />}
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <div>
          <label htmlFor="ct-name" className="lbl">Nome</label>
          <GrowField id="ct-name" name="full_name" required maxLength={200} defaultValue={v.full_name} autoComplete="off" enterKeyHint="next" />
        </div>
        <div>
          <label htmlFor="ct-kind" className="lbl">Tipo</label>
          <select id="ct-kind" name="kind" defaultValue={v.kind} className="field">{Object.entries(contactKinds).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="ct-ph" className="lbl">Telefone</label>
          <input id="ct-ph" name="phone" type="tel" inputMode="tel" maxLength={30} defaultValue={v.phone} autoComplete="off" className="field" />
        </div>
        <div>
          <label htmlFor="ct-wa" className="lbl">WhatsApp</label>
          <input id="ct-wa" name="whatsapp" type="tel" inputMode="tel" maxLength={30} defaultValue={v.whatsapp} autoComplete="off" className="field" />
        </div>
        <div>
          <label htmlFor="ct-em" className="lbl">E-mail</label>
          <input id="ct-em" name="email" type="email" maxLength={254} defaultValue={v.email} autoComplete="off" className="field" />
        </div>
      </div>
      <div className="grid grid-cols-[1fr_5.5rem] gap-4 [&>:last-child]:col-span-2 sm:grid-cols-[1fr_6rem_12rem] sm:[&>:last-child]:col-span-1">
        <div>
          <label htmlFor="ct-ci" className="lbl">Cidade</label>
          <input id="ct-ci" name="city" maxLength={120} defaultValue={v.city} className="field" />
        </div>
        <div>
          <label htmlFor="ct-uf" className="lbl">UF</label>
          <input id="ct-uf" name="state" maxLength={2} defaultValue={v.state} autoCapitalize="characters" className="field !px-2.5 uppercase" placeholder="SP" />
        </div>
        <div>
          <label htmlFor="ct-bd" className="lbl">Nascimento <span className="font-normal">(opcional)</span></label>
          <input id="ct-bd" name="birth_date" type="date" defaultValue={v.birth_date} className="field" />
        </div>
      </div>
      <div>
        <label htmlFor="ct-tg" className="lbl">Etiquetas <span className="font-normal">(separe por vírgula)</span></label>
        <input id="ct-tg" name="tags" maxLength={300} defaultValue={v.tags} className="field" placeholder="Ex.: investidor" />
      </div>
      <div>
        <label htmlFor="ct-nt" className="lbl">Anotações (só você vê)</label>
        <textarea id="ct-nt" name="notes" rows={4} maxLength={5000} defaultValue={v.notes} className="field" />
      </div>
      <FormFeedback state={state?.error ? state : undefined} />
      <SubmitButton pending="Salvando">{submitLabel}</SubmitButton>
    </ActionForm>
  );
}
