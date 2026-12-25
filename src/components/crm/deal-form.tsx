"use client";

import { useActionState, useState } from "react";
import { createDeal, saveDeal } from "@/app/app/negociacoes/actions";
import { safe } from "@/lib/act";
import { FormFeedback } from "@/components/form-feedback";
import { useSaved } from "@/components/ui/edit-sheet";
import { Money } from "@/components/ui/inputs";
import { moneyFrom } from "@/lib/money";
import { SubmitButton } from "@/components/submit-button";
import { dealTypes } from "@/lib/crm";
import { ActionForm } from "@/components/ui/action-form";
import { GrowField } from "../ui/grow";

const create = safe(createDeal), update = safe(saveDeal);

export type DealPropertyOption = { id: string; label: string; sale: number | null; rent: number | null };
export type DealValues = { id?: string; title: string; deal_type: string; contact_id: string; property_id: string; value: string; expected: string; notes: string; lead_id?: string };

export function DealForm({ v, contacts, properties, stages, submitLabel }: {
  v: DealValues; contacts: { id: string; label: string }[]; properties: DealPropertyOption[]; stages?: { id: string; name: string }[]; submitLabel: string;
}) {
  const [state, action] = useActionState(v.id ? update : create, undefined);
  useSaved(state);
  const [type, setType] = useState(v.deal_type);
  const [value, setValue] = useState(() => { if (v.value || !v.property_id) return v.value; const p = properties.find((x) => x.id === v.property_id); return moneyFrom(p ? (v.deal_type === "rent" ? p.rent : p.sale) : null); });
  const [prop, setProp] = useState(v.property_id);

  // sugere o valor do imóvel escolhido, sem sobrescrever o que o corretor já digitou
  function suggest(propertyId: string, dealType: string) {
    const p = properties.find((x) => x.id === propertyId);
    const price = p ? (dealType === "rent" ? p.rent : p.sale) : null;
    if (price && !value) setValue(moneyFrom(price));
  }

  return (
    <ActionForm action={action} className="space-y-5">
      {v.id && <input type="hidden" name="id" value={v.id} />}
      {v.lead_id && <input type="hidden" name="lead_id" value={v.lead_id} />}
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <div>
          <label htmlFor="dl-title" className="lbl">Nome da negociação {!v.id && <span className="font-normal">(opcional)</span>}</label>
          <GrowField id="dl-title" name="title" maxLength={200} defaultValue={v.title} placeholder="Preenche sozinho" required={Boolean(v.id)} enterKeyHint="next" />
        </div>
        <div>
          <span className="lbl">Tipo</span><input type="hidden" name="deal_type" value={type} />
          <div className="seg" role="group" aria-label="Tipo">{Object.entries(dealTypes).map(([k, l]) => <button key={k} type="button" aria-pressed={type === k} onClick={() => { setType(k); suggest(prop, k); }}>{l}</button>)}</div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="dl-ct" className="lbl">Cliente</label>
          <select id="dl-ct" name="contact_id" defaultValue={v.contact_id} className="field"><option value="">Escolher depois</option>{contacts.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        </div>
        <div>
          <label htmlFor="dl-pr" className="lbl">Imóvel</label>
          <select id="dl-pr" name="property_id" value={prop} onChange={(e) => { setProp(e.target.value); suggest(e.target.value, type); }} className="field"><option value="">Escolher depois</option>{properties.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Money id="dl-va" name="value" label={type === "rent" ? "Aluguel por mês" : "Valor"} value={value} onChange={setValue} />
        <div>
          <label htmlFor="dl-ex" className="lbl">Previsão de fechamento</label>
          <input id="dl-ex" name="expected" type="date" defaultValue={v.expected} className="field" />
        </div>
        {stages && (
          <div>
            <label htmlFor="dl-st" className="lbl">Etapa inicial</label>
            <select id="dl-st" name="stage_id" defaultValue={stages.find((s) => s.name === "Em negociação")?.id ?? stages[0]?.id} className="field">{stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          </div>
        )}
      </div>
      <div>
        <label htmlFor="dl-nt" className="lbl">Anotações (só você vê)</label>
        <textarea id="dl-nt" name="notes" rows={3} maxLength={5000} defaultValue={v.notes} className="field" />
      </div>
      <FormFeedback state={state?.error ? state : undefined} />
      <SubmitButton pending="Salvando">{submitLabel}</SubmitButton>
    </ActionForm>
  );
}
