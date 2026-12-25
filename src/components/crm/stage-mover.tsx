"use client";
import { useState } from "react";
import { moveLead } from "@/app/app/leads/actions";
import { moveDeal } from "@/app/app/negociacoes/actions";
import { act } from "@/lib/act";
import { dealLostReasons, leadLostReasons, shortStage } from "@/lib/crm";
import { CheckIcon, XIcon } from "../icons";
import { ask, toast } from "../ui/feedback";
import { LossSheet } from "./funnel";

type Stage = { id: string; name: string; kind: string };

/** Etapa do lead ou da negociação: a linha mostra onde está; um toque passa para a próxima. */
export function StageMover({ what, id, stages, stageId, lostReason }: { what: "lead" | "deal"; id: string; stages: Stage[]; stageId: string; lostReason: string | null }) {
  const [cur, setCur] = useState(stageId);
  const [loss, setLoss] = useState(false);
  const deal = what === "deal", move = deal ? moveDeal : moveLead;
  const open = stages.filter((s) => s.kind === "open"), won = stages.find((s) => s.kind === "won"), lost = stages.find((s) => s.kind === "lost");
  const st = stages.find((s) => s.id === cur), i = open.findIndex((s) => s.id === cur), next = i >= 0 ? open[i + 1] : null;

  const go = async (to: Stage, reason?: string) => {
    if (to.id === cur) return;
    if (deal && to.kind === "won" && !(await ask({ title: "Fechar este negócio?", text: "O imóvel ligado a ele fica como vendido ou alugado e sai do seu site.", yes: "Fechar negócio" }))) return;
    const old = cur;
    setCur(to.id);
    const r = await act(move(id, to.id, reason));
    if (!r.ok) { setCur(old); toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); return; }
    const text = to.kind === "won" ? (deal ? "Negócio fechado. Parabéns!" : "Fechou. O lead virou contato.") : `Agora em ${shortStage(to.name)}`;
    const back = stages.find((s) => s.id === old);
    toast(text, back && back.kind !== "lost" && !(deal && to.kind === "won") ? { action: "Desfazer", onAction: async () => { setCur(old); const u = await act(move(id, old)); if (!u.ok) { setCur(to.id); toast(u.error ?? "Não deu certo. Tente de novo.", { bad: true }); } } } : {});
  };

  return (
    <div>
      <p className="flex items-baseline justify-between gap-3"><strong className="text-lg font-semibold tracking-[-0.02em]">{st ? shortStage(st.name) : "Sem etapa"}</strong>{i >= 0 && <span className="hint">{i + 1} de {open.length}</span>}</p>
      {st?.kind === "lost" && lostReason && <p className="hint">{lostReason}</p>}
      <div className="path" role="group" aria-label="Etapas">{open.map((s, k) => <button key={s.id} type="button" title={s.name} aria-label={`${s.name}${s.id === cur ? ", etapa atual" : ""}`} aria-current={s.id === cur ? "step" : undefined} data-on={st?.kind === "won" || (i >= 0 && k <= i) ? "" : undefined} onClick={() => void go(s)} />)}</div>
      <div className="grid grid-cols-2 gap-2 pt-1 lg:flex lg:flex-wrap">
        {next && <button type="button" className="mini mini-on col-span-2 !min-h-11" onClick={() => void go(next)}>Passar para {shortStage(next.name)}</button>}
        {won && st?.kind !== "won" && <button type="button" className="mini !min-h-11" onClick={() => void go(won)}><CheckIcon size={17} strokeWidth={2.2} />Fechou</button>}
        {lost && st?.kind !== "lost" && <button type="button" className="mini !min-h-11" onClick={() => setLoss(true)}><XIcon size={17} />Perdeu</button>}
        {st?.kind !== "open" && open[0] && <button type="button" className="mini !min-h-11" onClick={() => void go(deal ? open[open.length - 1] : open[1] ?? open[0])}>Reabrir</button>}
      </div>
      {lost && <LossSheet open={loss} title={deal ? "Por que a negociação se perdeu?" : "Por que esse lead se perdeu?"} reasons={deal ? dealLostReasons : leadLostReasons} onClose={() => setLoss(false)} onPick={(r) => { setLoss(false); void go(lost, r); }} />}
    </div>
  );
}
