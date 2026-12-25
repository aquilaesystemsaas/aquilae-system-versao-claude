"use client";

import { useActionState, useState } from "react";
import { saveRental } from "@/app/app/alugueis/actions";
import { safe } from "@/lib/act";
import { FormFeedback } from "@/components/form-feedback";
import { SubmitButton } from "@/components/submit-button";
import { useSaved } from "@/components/ui/edit-sheet";
import { Money, Toggle } from "@/components/ui/inputs";
import { moneyFrom } from "@/lib/money";
import { ActionForm } from "@/components/ui/action-form";
import { GrowField } from "../ui/grow";

const send = safe(saveRental);

export type RentalValues = { id?: string; property_id: string; property_label: string; contact_id: string; tenant_name: string; tenant_phone: string; amount: string; due_day: string; first_due: string; end_date: string; notes: string };
type PropOpt = { id: string; label: string; title: string; rent: number | null; rented: boolean };
type ContactOpt = { id: string; name: string; phone: string };

/** Contrato de aluguel. Escolher o imóvel e o contato preenche o resto; quem não está cadastrado entra à mão. */
export function RentalForm({ v, properties, contacts, submitLabel }: { v: RentalValues; properties: PropOpt[]; contacts: ContactOpt[]; submitLabel: string }) {
  const [state, action] = useActionState(send, undefined);
  useSaved(state);
  const [prop, setProp] = useState(v.property_id);
  const [label, setLabel] = useState(v.property_label);
  const [contact, setContact] = useState(v.contact_id);
  const [name, setName] = useState(v.tenant_name);
  const [phone, setPhone] = useState(v.tenant_phone);
  const [amount, setAmount] = useState(v.amount);
  const [rented, setRented] = useState(true);
  const chosen = properties.find((p) => p.id === prop);

  function pickProperty(id: string) {
    const before = properties.find((p) => p.id === prop), p = properties.find((x) => x.id === id);
    setProp(id);
    // troca o nome e sugere o valor sem apagar o que a pessoa digitou
    if (p && (!label || label === before?.title)) setLabel(p.title);
    if (p?.rent && !amount) setAmount(moneyFrom(p.rent));
  }
  function pickContact(id: string) {
    const before = contacts.find((c) => c.id === contact), c = contacts.find((x) => x.id === id);
    setContact(id);
    if (c && (!name || name === before?.name)) setName(c.name);
    if (c && (!phone || phone === before?.phone)) setPhone(c.phone);
  }

  return (
    <ActionForm action={action} className="space-y-8">
      {v.id && <input type="hidden" name="id" value={v.id} />}
      <fieldset className="space-y-4">
        <legend className="mb-3 text-lg font-semibold tracking-[-0.02em]">Imóvel</legend>
        {properties.length > 0 && (
          <div>
            <label htmlFor="rt-pr" className="lbl">Escolher dos seus imóveis</label>
            <select id="rt-pr" name="property_id" value={prop} onChange={(e) => pickProperty(e.target.value)} className="field"><option value="">Não está cadastrado</option>{properties.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
          </div>
        )}
        <div>
          <label htmlFor="rt-lb" className="lbl">Como você chama este imóvel</label>
          <GrowField id="rt-lb" name="property_label" value={label} onText={setLabel} required minLength={2} maxLength={200} placeholder="Ex.: Apto Jardins, 52" enterKeyHint="next" />
        </div>
        {!v.id && chosen && !chosen.rented && <><input type="hidden" name="mark_rented" value={rented ? "on" : ""} /><Toggle on={rented} onChange={setRented} title="Marcar como alugado" text="O imóvel sai do seu site." /></>}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 text-lg font-semibold tracking-[-0.02em]">Inquilino</legend>
        {contacts.length > 0 && (
          <div>
            <label htmlFor="rt-ct" className="lbl">Escolher dos seus contatos</label>
            <select id="rt-ct" name="contact_id" value={contact} onChange={(e) => pickContact(e.target.value)} className="field"><option value="">Preencher à mão</option>{contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="rt-nm" className="lbl">Nome</label>
            <GrowField id="rt-nm" name="tenant_name" value={name} onText={setName} required minLength={2} maxLength={200} autoComplete="off" enterKeyHint="next" />
          </div>
          <div>
            <label htmlFor="rt-ph" className="lbl">WhatsApp</label>
            <input id="rt-ph" name="tenant_phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={30} placeholder="(11) 91234-5678" className="field" autoComplete="off" />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 text-lg font-semibold tracking-[-0.02em]">Pagamento</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Money id="rt-am" name="amount" label="Valor por mês" value={amount} onChange={setAmount} />
          {v.id ? (
            <div>
              <label htmlFor="rt-dd" className="lbl">Dia do vencimento</label>
              <input id="rt-dd" name="due_day" type="number" inputMode="numeric" min={1} max={31} defaultValue={v.due_day} required className="field" />
            </div>
          ) : (
            <div>
              <label htmlFor="rt-fd" className="lbl">Próximo vencimento</label>
              <input id="rt-fd" name="first_due" type="date" defaultValue={v.first_due} required className="field" />
              <p className="hint mt-1.5">O primeiro aluguel que ainda não foi pago.</p>
            </div>
          )}
          <div>
            <label htmlFor="rt-ed" className="lbl">Fim do contrato <span className="font-normal">(se tiver)</span></label>
            <input id="rt-ed" name="end_date" type="date" defaultValue={v.end_date} className="field" />
          </div>
        </div>
        <div>
          <label htmlFor="rt-nt" className="lbl">Anotações <span className="font-normal">(só você vê)</span></label>
          <textarea id="rt-nt" name="notes" rows={3} maxLength={5000} defaultValue={v.notes} className="field" />
        </div>
      </fieldset>
      <FormFeedback state={state?.error ? state : undefined} />
      <SubmitButton pending="Salvando">{submitLabel}</SubmitButton>
    </ActionForm>
  );
}
