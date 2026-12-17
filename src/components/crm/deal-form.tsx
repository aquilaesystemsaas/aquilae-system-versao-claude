"use client";

import { useActionState, useState } from "react";
import { createDeal, saveDeal } from "@/app/app/negociacoes/actions";
import { FormFeedback } from "@/components/form-feedback";
import { SubmitButton } from "@/components/submit-button";
import { dealTypes } from "@/lib/crm";

export type DealPropertyOption = { id: string; label: string; sale: number | null; rent: number | null };
export type DealValues = { id?: string; title: string; deal_type: string; contact_id: string; property_id: string; value: string; expected: string; notes: string; lead_id?: string };

export function DealForm({ v, contacts, properties, stages, submitLabel }: {
  v: DealValues; contacts: { id: string; label: string }[]; properties: DealPropertyOption[]; stages?: { id: string; name: string }[]; submitLabel: string;
}) {
  const [state, action] = useActionState(v.id ? saveDeal : createDeal, undefined);
  const [type, setType] = useState(v.deal_type);
  const [value, setValue] = useState(v.value);
  const [prop, setProp] = useState(v.property_id);

  // sugere o valor do imóvel escolhido, sem sobrescrever o que o corretor já digitou
  function suggest(propertyId: string, dealType: string) {
    const p = properties.find((x) => x.id === propertyId);
    const price = p ? (dealType === "rent" ? p.rent : p.sale) : null;
    if (price && !value) setValue(String(price).replace(".", ","));
  }

  return (
    <form action={action} className="space-y-5">
      {v.id && <input type="hidden" name="id" value={v.id} />}
      {v.lead_id && <input type="hidden" name="lead_id" value={v.lead_id} />}
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <div className="space-y-1.5">
          <label htmlFor="dl-title" className="text-sm font-medium">Nome da negociação {!v.id && <span className="font-normal text-muted">(opcional)</span>}</label>
          <input id="dl-title" name="title" maxLength={200} defaultValue={v.title} className="field" placeholder="Ex.: Carlos Souza · AQ-001" required={Boolean(v.id)} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="dl-type" className="text-sm font-medium">Tipo</label>
          <select id="dl-type" name="deal_type" value={type} onChange={(e) => { setType(e.target.value); suggest(prop, e.target.value); }} className="field">
            {Object.entries(dealTypes).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="dl-ct" className="text-sm font-medium">Cliente</label>
          <select id="dl-ct" name="contact_id" defaultValue={v.contact_id} className="field"><option value="">Escolher depois</option>{contacts.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="dl-pr" className="text-sm font-medium">Imóvel</label>
          <select id="dl-pr" name="property_id" value={prop} onChange={(e) => { setProp(e.target.value); suggest(e.target.value, type); }} className="field"><option value="">Escolher depois</option>{properties.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor="dl-va" className="text-sm font-medium">Valor (R$)</label>
          <input id="dl-va" name="value" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} className="field" placeholder="850.000,00" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="dl-ex" className="text-sm font-medium">Previsão de fechamento</label>
          <input id="dl-ex" name="expected" type="date" defaultValue={v.expected} className="field" />
        </div>
        {stages && (
          <div className="space-y-1.5">
            <label htmlFor="dl-st" className="text-sm font-medium">Etapa inicial</label>
            <select id="dl-st" name="stage_id" defaultValue={stages.find((s) => s.name === "Em negociação")?.id ?? stages[0]?.id} className="field">{stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          </div>
        )}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="dl-nt" className="text-sm font-medium">Anotações (só você vê)</label>
        <textarea id="dl-nt" name="notes" rows={3} maxLength={5000} defaultValue={v.notes} className="field" />
      </div>
      <FormFeedback state={state} />
      <SubmitButton pending="Salvando...">{submitLabel}</SubmitButton>
    </form>
  );
}
