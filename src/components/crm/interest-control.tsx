"use client";

import { useState, useTransition } from "react";
import { setInterest } from "@/app/app/contatos/actions";
import { act } from "@/lib/act";
import { interestLevels, type InterestLevel } from "@/lib/crm";
import { HeartIcon } from "../icons";
import { toast } from "../ui/feedback";

/** Interesse do cliente num imóvel: um toque marca, outro toque sobe o nível, tocar no nível atual tira. */
export function InterestControl({ contactId, propertyId, level: initial, title }: { contactId: string; propertyId: string; level: InterestLevel | null; title: string }) {
  const [level, setLevel] = useState<InterestLevel | null>(initial);
  const [pending, start] = useTransition();
  const save = (next: InterestLevel | null) => {
    const prev = level;
    setLevel(next);
    start(async () => { const r = await act(setInterest(contactId, propertyId, next)); if (!r.ok) { setLevel(prev); toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); } });
  };
  if (level === null) return <button type="button" disabled={pending} className="mini mt-2.5" onClick={() => save("medium")}><HeartIcon size={16} />Gostou<span className="sr-only"> de {title}</span></button>;
  return (
    <div className="seg mt-2.5 [&>button]:!min-h-9 [&>button]:!px-1 [&>button]:!text-[0.8125rem]" role="group" aria-label={`Interesse em ${title}`}>
      {(Object.keys(interestLevels) as InterestLevel[]).map((k) => <button key={k} type="button" disabled={pending} aria-pressed={level === k} onClick={() => save(level === k ? null : k)}>{interestLevels[k]}</button>)}
    </div>
  );
}
