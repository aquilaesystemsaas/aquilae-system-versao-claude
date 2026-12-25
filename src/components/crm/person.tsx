"use client";
import { useRef, useState, useTransition } from "react";
import { addActivity } from "@/app/app/crm-actions";
import { act } from "@/lib/act";
import { activityTypes, dayKey, fmtDay, fmtTime, systemActivityLabels, type ActivityType } from "@/lib/crm";
import { toast } from "../ui/feedback";

export type Act = { id: string; type: string; subject: string | null; content: string | null; occurred_at: string };
const kinds: ActivityType[] = ["note", "call", "whatsapp", "visit", "meeting", "proposal", "email"];
const guess = (t: string): ActivityType => (/liguei|ligou|liga[çc][aã]o|telefone|falei com/i.test(t) ? "call" : /whats|zap|mensagem|áudio|audio/i.test(t) ? "whatsapp" : /visit/i.test(t) ? "visit" : /proposta/i.test(t) ? "proposal" : /reuni/i.test(t) ? "meeting" : /e-?mail/i.test(t) ? "email" : "note");

/** Conversas e anotações: escreve em uma linha; o tipo é sugerido pelo texto e pode ser trocado. */
export function Conversations({ items, leadId, contactId, dealId, name }: { items: Act[]; leadId?: string; contactId?: string; dealId?: string; name?: string }) {
  const [text, setText] = useState("");
  const [kind, setKind] = useState<ActivityType | null>(null);
  const [on, setOn] = useState(false);
  // a nota nova aparece na hora e sai de cena quando a lista do servidor chega com ela
  const [mine, setMine] = useState<{ a: Act; seen: Act[] }[]>([]);
  const [all, setAll] = useState(false);
  const [pending, start] = useTransition();
  const box = useRef<HTMLTextAreaElement>(null);
  const type = kind ?? guess(text);
  const save = () => {
    const t = text.trim();
    if (t.length < 2) { box.current?.focus(); return; }
    const tmp: Act = { id: `novo-${Date.now()}`, type, subject: t, content: null, occurred_at: new Date().toISOString() };
    setMine([{ a: tmp, seen: items }]); setText(""); setKind(null); setOn(false);
    start(async () => {
      const r = await act(addActivity({ leadId, contactId, dealId, type, text: t }));
      if (!r.ok) { setMine([]); setText((now) => now || t); setOn(true); toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); return; }
      toast("Anotado");
    });
  };
  const list = [...mine.filter((m) => m.seen === items).map((m) => m.a), ...items], shown = all ? list : list.slice(0, 6);
  const today = dayKey(new Date()), yesterday = dayKey(new Date(Date.now() - 86400000));
  const when = (v: string) => { const k = dayKey(v); return k === today ? `hoje às ${fmtTime(v)}` : k === yesterday ? `ontem às ${fmtTime(v)}` : `${fmtDay(v).split(",")[1]?.trim()} às ${fmtTime(v)}`; };
  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); save(); }}>
        <label><span className="sr-only">Anotar o que aconteceu{name ? ` com ${name}` : ""}</span>
          <textarea ref={box} rows={on ? 3 : 1} value={text} onFocus={() => setOn(true)} onChange={(e) => setText(e.target.value)} placeholder="Anotar o que aconteceu" maxLength={5000} className="field !min-h-[3.125rem] !resize-none" /></label>
        {on && (
          <div className="mt-2.5 flex items-center gap-2">
            <div className="min-w-0 flex-1 overflow-hidden"><div className="opts opts-x !mx-0 !px-0.5">{kinds.map((k) => <button key={k} type="button" className="opt !min-h-10 !px-3 !text-sm" aria-pressed={type === k} onClick={() => setKind(k)}>{activityTypes[k]}</button>)}</div></div>
            <button type="submit" className="btn btn-sm btn-gold shrink-0" disabled={pending || text.trim().length < 2}>Anotar</button>
          </div>
        )}
      </form>
      {list.length === 0 ? <p className="mt-3 text-tx2">Nada anotado ainda. O que você escrever aqui fica no histórico.</p> : (
        <ol className="line-list mt-4">
          {shown.map((a) => {
            const auto = a.type === "stage_change" || a.type === "system";
            const label = (activityTypes as Record<string, string>)[a.type] ?? systemActivityLabels[a.type] ?? "Registro";
            return <li key={a.id} data-auto={auto ? "" : undefined}><p className={auto ? "text-tx2" : "font-semibold"}>{(a.subject ?? a.content ?? label).replace(/ → /g, " para ")}</p>{a.subject && a.content && <p className="mt-0.5 whitespace-pre-line text-tx2">{a.content}</p>}<p className="hint">{auto ? "" : `${label}, `}{auto ? when(a.occurred_at).replace(/^./, (c) => c.toUpperCase()) : when(a.occurred_at)}</p></li>;
          })}
        </ol>
      )}
      {list.length > 6 && <button type="button" className="mini mt-1" onClick={() => setAll((v) => !v)}>{all ? "Mostrar menos" : `Ver tudo (${list.length})`}</button>}
    </div>
  );
}
