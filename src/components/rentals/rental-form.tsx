"use client";
import { useActionState, useState } from "react";
import { saveRental } from "@/app/app/alugueis/actions";
import { FormFeedback } from "@/components/form-feedback";
import { SubmitButton } from "@/components/submit-button";

export type RentalValues = { id?: string; property_id: string; property_label: string; contact_id: string; tenant_name: string; tenant_phone: string; amount: string; due_day: string; first_due: string; end_date: string; notes: string };
type PropOpt = { id: string; label: string; title: string; rent: number | null; rented: boolean };
type ContactOpt = { id: string; name: string; phone: string };

const money = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function RentalForm({ v, properties, contacts, submitLabel }: { v: RentalValues; properties: PropOpt[]; contacts: ContactOpt[]; submitLabel: string }) {
  const [state, action] = useActionState(saveRental, undefined);
  const [prop, setProp] = useState(v.property_id);
  const [label, setLabel] = useState(v.property_label);
  const [contact, setContact] = useState(v.contact_id);
  const [name, setName] = useState(v.tenant_name);
  const [phone, setPhone] = useState(v.tenant_phone);
  const [amount, setAmount] = useState(v.amount);
  const chosen = properties.find((p) => p.id === prop);

  function pickProperty(id: string) {
    const before = properties.find((p) => p.id === prop);
    const p = properties.find((x) => x.id === id);
    setProp(id);
    // troca o nome e sugere o valor sem apagar o que a pessoa digitou
    if (p && (!label || label === before?.title)) setLabel(p.title);
    if (p?.rent && !amount) setAmount(money(p.rent));
  }
  function pickContact(id: string) {
    const before = contacts.find((c) => c.id === contact);
    const c = contacts.find((x) => x.id === id);
    setContact(id);
    if (c && (!name || name === before?.name)) setName(c.name);
    if (c && (!phone || phone === before?.phone)) setPhone(c.phone);
  }

  return (
    <form action={action} className="space-y-6">
      {v.id && <input type="hidden" name="id" value={v.id} />}
      <fieldset className="space-y-4">
        <legend className="font-display text-lg">Imóvel</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="rt-pr" className="text-sm font-medium">Imóvel da Aquilae <span className="font-normal text-muted">(opcional)</span></label>
            <select id="rt-pr" name="property_id" value={prop} onChange={(e) => pickProperty(e.target.value)} className="field"><option value="">Não está cadastrado</option>{properties.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="rt-lb" className="text-sm font-medium">Nome do imóvel</label>
            <input id="rt-lb" name="property_label" value={label} onChange={(e) => setLabel(e.target.value)} required minLength={2} maxLength={200} placeholder="Ex.: Apto Jardins, 52" className="field" />
          </div>
        </div>
        {!v.id && chosen && !chosen.rented && (
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="mark_rented" defaultChecked className="mt-0.5 h-5 w-5 accent-[#CFB677]" />
            <span>Marcar este imóvel como alugado e tirar do meu site.</span>
          </label>
        )}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display text-lg">Inquilino</legend>
        {contacts.length > 0 && (
          <div className="space-y-1.5">
            <label htmlFor="rt-ct" className="text-sm font-medium">Buscar nos seus contatos <span className="font-normal text-muted">(opcional)</span></label>
            <select id="rt-ct" name="contact_id" value={contact} onChange={(e) => pickContact(e.target.value)} className="field"><option value="">Preencher à mão</option>{contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="rt-nm" className="text-sm font-medium">Nome</label>
            <input id="rt-nm" name="tenant_name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={200} className="field" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="rt-ph" className="text-sm font-medium">WhatsApp</label>
            <input id="rt-ph" name="tenant_phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={30} placeholder="(11) 91234-5678" className="field" />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-display text-lg">Pagamento</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="rt-am" className="text-sm font-medium">Valor por mês (R$)</label>
            <input id="rt-am" name="amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} required placeholder="2.500,00" className="field" />
          </div>
          {v.id ? (
            <div className="space-y-1.5">
              <label htmlFor="rt-dd" className="text-sm font-medium">Dia do vencimento</label>
              <input id="rt-dd" name="due_day" type="number" min={1} max={31} defaultValue={v.due_day} required className="field" />
            </div>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="rt-fd" className="text-sm font-medium">Próximo vencimento</label>
              <input id="rt-fd" name="first_due" type="date" defaultValue={v.first_due} required className="field" />
            </div>
          )}
          <div className="space-y-1.5">
            <label htmlFor="rt-ed" className="text-sm font-medium">Fim do contrato <span className="font-normal text-muted">(opcional)</span></label>
            <input id="rt-ed" name="end_date" type="date" defaultValue={v.end_date} className="field" />
          </div>
        </div>
        {!v.id && <p className="text-xs text-muted">Use a data do primeiro aluguel que ainda não foi pago. Os meses seguintes vencem no mesmo dia.</p>}
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor="rt-nt" className="text-sm font-medium">Anotações (só você vê)</label>
        <textarea id="rt-nt" name="notes" rows={3} maxLength={5000} defaultValue={v.notes} className="field" />
      </div>
      <FormFeedback state={state} />
      <SubmitButton pending="Salvando...">{submitLabel}</SubmitButton>
    </form>
  );
}
