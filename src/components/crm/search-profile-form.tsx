"use client";

import { useActionState } from "react";
import { saveSearchProfile } from "@/app/app/contatos/actions";
import { FormFeedback } from "@/components/form-feedback";
import { SubmitButton } from "@/components/submit-button";
import { propertyTypes } from "@/lib/properties";
import type { SearchProfile } from "@/lib/matching";

const plain = (n: number | null) => (n == null ? "" : String(n).replace(".", ","));

export function SearchProfileForm({ contactId, p }: { contactId: string; p: SearchProfile }) {
  const [state, action] = useActionState(saveSearchProfile, undefined);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="id" value={contactId} />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor="sp-pu" className="text-sm font-medium">Quer</label>
          <select id="sp-pu" name="purpose" defaultValue={p.purpose ?? ""} className="field"><option value="">Comprar ou alugar</option><option value="sale">Comprar</option><option value="rent">Alugar</option></select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="sp-mn" className="text-sm font-medium">Valor mínimo (R$)</label>
          <input id="sp-mn" name="min" inputMode="decimal" defaultValue={plain(p.min)} className="field" placeholder="500.000" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="sp-mx" className="text-sm font-medium">Valor máximo (R$)</label>
          <input id="sp-mx" name="max" inputMode="decimal" defaultValue={plain(p.max)} className="field" placeholder="1.200.000" />
        </div>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Tipo de imóvel <span className="font-normal text-muted">(marque os que interessam; nenhum = todos)</span></legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(propertyTypes).map(([k, l]) => (
            <label key={k} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-sm ring-1 ring-line has-[:checked]:bg-gold has-[:checked]:font-semibold has-[:checked]:text-ink has-[:checked]:ring-gold">
              <input type="checkbox" name="types" value={k} defaultChecked={p.types.includes(k)} className="sr-only" />{l}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="sp-ci" className="text-sm font-medium">Cidade</label>
          <input id="sp-ci" name="city" maxLength={120} defaultValue={p.city} className="field" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="sp-ho" className="text-sm font-medium">Bairros <span className="font-normal text-muted">(separe por vírgula)</span></label>
          <input id="sp-ho" name="hoods" maxLength={300} defaultValue={p.neighborhoods.join(", ")} className="field" placeholder="Jardins, Pinheiros" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="sp-bd" className="text-sm font-medium">Quartos (mínimo)</label>
          <select id="sp-bd" name="bedrooms" defaultValue={p.bedrooms == null ? "" : String(p.bedrooms)} className="field"><option value="">Qualquer</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}{n === 5 ? " ou mais" : "+"}</option>)}</select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="sp-pk" className="text-sm font-medium">Vagas (mínimo)</label>
          <select id="sp-pk" name="parking" defaultValue={p.parking == null ? "" : String(p.parking)} className="field"><option value="">Qualquer</option>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}{n === 4 ? " ou mais" : "+"}</option>)}</select>
        </div>
      </div>
      <FormFeedback state={state} />
      <SubmitButton pending="Salvando...">Salvar o que ele procura</SubmitButton>
    </form>
  );
}
