"use client";
import Link from "next/link";
import { useState } from "react";
import { setTaskDone } from "@/app/app/crm-actions";
import { act } from "@/lib/act";
import { Avatar } from "../avatar";
import { CallButton, Nudge, useCalled } from "../crm/call-lead";
import { ChevronRightIcon, KeyIcon, ValuationIcon } from "../icons";
import { toast } from "../ui/feedback";

export type Wait =
  | { kind: "lead"; id: string; name: string; text: string; image: string | null; wa: string | null; first: boolean }
  | { kind: "rental"; id: string; name: string; late: boolean; label: string; amount: string; image: string | null; wa: string | null }
  | { kind: "valuation"; id: string; name: string; text: string; wa: string | null }
  | { kind: "task"; id: string; name: string; text: string; late: boolean };

/** Quem está esperando: aluguel vencido, lead sem resposta, avaliação pedida e tarefa do dia. Tudo se resolve daqui. */
export function Waiting({ items, next }: { items: Wait[]; next: { id: string; name: string } | null }) {
  const [called, setCalled] = useCalled();
  const [done, setDone] = useState<string[]>([]);
  const tick = async (t: { id: string }) => {
    setDone((d) => [...d, t.id]);
    const back = () => { setDone((d) => d.filter((x) => x !== t.id)); };
    const r = await act(setTaskDone(t.id, true));
    if (!r.ok) { back(); toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); return; }
    toast("Tarefa concluída", { action: "Desfazer", onAction: async () => { back(); const u = await act(setTaskDone(t.id, false)); if (!u.ok) { setDone((d) => [...d, t.id]); toast(u.error ?? "Não deu certo. Tente de novo.", { bad: true }); } } });
  };
  return (
    <ul className="rows">
      {items.map((w) => {
        const href = w.kind === "lead" ? `/app/leads/${w.id}` : w.kind === "rental" ? `/app/alugueis/${w.id}` : w.kind === "valuation" ? "/app/avaliacoes" : "/app/agenda";
        const img = w.kind === "lead" || w.kind === "rental" ? w.image : null;
        const off = done.includes(w.id);
        return (
          <li key={w.kind + w.id}>
            <div className={`row transition-opacity ${off ? "opacity-50" : ""}`}>
              {w.kind === "task"
                ? <span className="cell flex justify-center"><button type="button" className="tick up" aria-pressed={off} aria-label={`Concluir: ${w.name}`} onClick={() => !off && void tick(w)}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg></button></span>
                // eslint-disable-next-line @next/next/no-img-element
                : img ? <img src={img} alt="" className="thumb" /> : w.kind === "lead" ? <Avatar name={w.name} size={52} /> : <span className="thumb flex items-center justify-center text-tx2">{w.kind === "rental" ? <KeyIcon size={22} /> : <ValuationIcon size={22} />}</span>}
              <div className="min-w-0">
                <h3 className={`truncate ${off ? "line-through decoration-1" : ""}`}><Link href={href} className="hit">{w.name}</Link></h3>
                <p className="truncate">{w.kind === "rental" ? <><span className={w.late ? "bad" : "font-semibold text-tx"}>{w.label}</span>, {w.amount}</> : w.kind === "task" && w.late ? <span className="bad">{w.text}</span> : w.text}</p>
              </div>
              {"wa" in w && w.wa ? <CallButton href={w.wa} name={w.name} onCall={w.kind === "lead" && w.first && next ? () => setCalled(w.id) : undefined} /> : w.kind === "task" ? <span /> : <ChevronRightIcon size={18} className="go" />}
            </div>
            {w.kind === "lead" && w.first && next && called === w.id && <Nudge id={w.id} name={w.name} stage={next} onEnd={() => setCalled(null)} />}
          </li>
        );
      })}
    </ul>
  );
}
