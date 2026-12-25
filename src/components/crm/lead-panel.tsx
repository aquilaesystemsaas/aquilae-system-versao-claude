"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { convertLead, deleteLead, saveFollowup } from "@/app/app/leads/actions";
import { act } from "@/lib/act";
import { TrashIcon, UsersIcon } from "../icons";
import { ask, toast } from "../ui/feedback";
import { addDays, labelDay, todayKey } from "../ui/when";

/** Próximo passo com data e a anotação fixa. Salva sozinho ao sair do campo. */
export function LeadNext({ id, nextAction, nextAt, notes }: { id: string; nextAction: string; nextAt: string; notes: string }) {
  const [v, setV] = useState({ nextAction, nextAt, notes });
  const saved = useRef({ nextAction, nextAt, notes });
  const [, start] = useTransition();
  const save = (n: typeof v) => {
    if (n.nextAction === saved.current.nextAction && n.nextAt === saved.current.nextAt && n.notes === saved.current.notes) return;
    const old = saved.current; saved.current = n;
    start(async () => { const r = await act(saveFollowup(id, n)); if (!r.ok) { saved.current = old; toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); } else toast("Salvo"); });
  };
  const at = (x: string) => { const n = { ...v, nextAt: x }; setV(n); save(n); };
  const t = todayKey(), day = v.nextAt.slice(0, 10), quick: [string, string][] = [[`${t}T18:00`, "Hoje"], [`${addDays(t, 1)}T10:00`, "Amanhã"], [`${addDays(t, 3)}T10:00`, "Em 3 dias"]];
  const free = v.nextAt && !quick.some(([k]) => k === v.nextAt);
  return (
    <div className="space-y-3">
      <label className="block"><span className="sr-only">Próximo passo</span><input className="field" value={v.nextAction} maxLength={200} onChange={(e) => setV({ ...v, nextAction: e.target.value })} onBlur={() => save(v)} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} placeholder="Enviar fotos do apartamento" enterKeyHint="done" /></label>
      {v.nextAction.trim() && (
        <div className="opts" role="group" aria-label="Quando">
          {quick.map(([k, l]) => <button key={l} type="button" className="opt !min-h-10 !px-3 !text-sm" aria-pressed={v.nextAt === k} onClick={() => at(v.nextAt === k ? "" : k)}>{l}</button>)}
          <label className="opt !min-h-10 !px-3 !text-sm" data-on={Boolean(free) ? "" : undefined}>{free ? `${labelDay(day)}, ${v.nextAt.slice(11)}` : "Escolher"}<input type="datetime-local" value={v.nextAt} onChange={(e) => at(e.target.value)} onClick={(e) => { try { e.currentTarget.showPicker(); } catch { /* o toque já abre */ } }} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label="Escolher data e hora" /></label>
        </div>
      )}
      <label className="block"><span className="lbl">Para lembrar sempre</span><textarea className="field !min-h-[4.5rem]" rows={2} value={v.notes} maxLength={5000} onChange={(e) => setV({ ...v, notes: e.target.value })} onBlur={() => save(v)} placeholder="Perfil, preferências, combinados. Só você vê." /></label>
    </div>
  );
}

export function LeadMore({ id, name, contactId }: { id: string; name: string; contactId: string | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap gap-2">
      {!contactId && <button type="button" disabled={pending} className="mini !min-h-11" onClick={() => start(async () => { const r = await act(convertLead(id)); if (r.ok && r.contactId) { toast("Contato criado"); router.push(`/app/contatos/${r.contactId}`); } else toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); })}><UsersIcon size={17} />Salvar como contato</button>}
      <button type="button" disabled={pending} className="mini mini-bad !min-h-11" onClick={async () => {
        if (!(await ask({ title: `Excluir ${name}?`, text: "O histórico desse lead também é apagado. Isso não tem volta.", yes: "Excluir lead", danger: true }))) return;
        start(async () => { const r = await act(deleteLead(id)); if (r.ok) { toast("Lead excluído"); router.push("/app/leads"); } else toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); });
      }}><TrashIcon size={17} />Excluir</button>
    </div>
  );
}
