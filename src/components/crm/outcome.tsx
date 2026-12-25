"use client";
import { useState, useTransition } from "react";
import { addActivity, rescheduleAppointment, setAppointmentStatus } from "@/app/app/crm-actions";
import { act } from "@/lib/act";
import { firstName, type AppointmentStatus } from "@/lib/crm";
import { Sheet } from "../ui/sheet";
import { toast } from "../ui/feedback";
import { labelDay, nextSlot, When } from "../ui/when";

export type Past = { id: string; title: string; type: string; when: string; person: string | null; leadId: string | null; contactId: string | null };

const ask: Record<string, (p: string | null) => string> = {
  call: (p) => (p ? `Como foi a ligação com ${p}?` : "A ligação aconteceu?"),
  visit: (p) => (p ? `Como foi a visita com ${p}?` : "A visita aconteceu?"),
  meeting: (p) => (p ? `Como foi a reunião com ${p}?` : "A reunião aconteceu?"),
  signing: () => "A assinatura aconteceu?",
  other: () => "O compromisso aconteceu?",
};
const answers: Record<string, [string, string]> = { call: ["Falei", "Não atendeu"], visit: ["Aconteceu", "Não veio"], meeting: ["Aconteceu", "Não veio"], signing: ["Assinou", "Não rolou"], other: ["Aconteceu", "Não rolou"] };

/** "Como foi?": responde com um toque. Depois, se quiser, anota o que ficou combinado (onNote avisa que a anotação abriu). */
export function Outcome({ a, onNote, onDone, plain = false }: { a: Past; onNote?: () => void; onDone?: () => void; plain?: boolean }) {
  const [step, setStep] = useState<"ask" | "note" | "gone">("ask");
  const [again, setAgain] = useState(false);
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();
  const who = a.person ? firstName(a.person) : null;
  const [yes, no] = answers[a.type] ?? answers.other;

  const mark = (status: AppointmentStatus, text: string) => {
    const linked = Boolean(a.leadId || a.contactId);
    const note = status === "done" && linked;
    setStep(note ? "note" : "gone");
    if (note) onNote?.();
    start(async () => {
      const r = await act(setAppointmentStatus(a.id, status));
      if (!r.ok) { setStep("ask"); toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); return; }
      toast(text, { action: "Desfazer", onAction: async () => { setStep("ask"); const u = await act(setAppointmentStatus(a.id, "scheduled")); if (!u.ok) toast(u.error ?? "Não deu certo. Tente de novo.", { bad: true }); } });
      if (!note) onDone?.();
    });
  };
  const save = () => start(async () => {
    const r = await act(addActivity({ leadId: a.leadId, contactId: a.contactId, type: a.type === "call" ? "call" : a.type === "visit" ? "visit" : "note", text: note }));
    if (!r.ok) { toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); return; }
    toast("Anotado no histórico"); setStep("gone"); onDone?.();
  });

  if (step === "gone") return null;
  return (
    <section className={plain ? "" : "askc"} aria-label={(ask[a.type] ?? ask.other)(who)}>
      {step === "ask" ? (
        <>
          <h3 className={plain ? "text-[1.375rem] !leading-7 !tracking-[-0.026em]" : ""}>{(ask[a.type] ?? ask.other)(who)}</h3>
          <p className={plain ? "mt-1 text-tx2" : ""}>{a.when}{a.type === "visit" || a.type === "other" || a.type === "signing" || !who ? `, ${a.title}` : ""}</p>
          <div className={`askc-b ${plain ? "!mt-5 [&>button]:!min-h-12" : ""}`}>
            <button type="button" disabled={pending} onClick={() => mark("done", "Marcado como feito")}>{yes}</button>
            <button type="button" disabled={pending} onClick={() => mark("no_show", a.type === "call" ? "Marcado: não atendeu" : "Marcado: não aconteceu")}>{no}</button>
            <button type="button" disabled={pending} onClick={() => setAgain(true)}>Remarcar</button>
          </div>
        </>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); save(); }}>
          <label><h3 className={plain ? "text-[1.375rem] !leading-7 !tracking-[-0.026em]" : ""}>O que ficou combinado?</h3>
            <textarea autoFocus className="field mt-3 !min-h-[4.5rem]" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder={`Vai para o histórico${who ? ` de ${who}` : ""}`} maxLength={5000} /></label>
          <div className="mt-2.5 grid grid-cols-2 gap-2"><button type="button" className="btn btn-sm btn-line" onClick={() => { setStep("gone"); onDone?.(); }}>Agora não</button><button type="submit" className="btn btn-sm btn-gold" disabled={pending || note.trim().length < 2}>Salvar anotação</button></div>
        </form>
      )}
      <Reschedule id={a.id} title={a.title} open={again} onClose={() => setAgain(false)} onDone={() => { setStep("gone"); onDone?.(); }} />
    </section>
  );
}

/** Escolhe outro dia e hora para um compromisso que já existe. */
export function Reschedule({ id, title, open, onClose, onDone, from }: { id: string; title: string; open: boolean; onClose: () => void; onDone?: () => void; from?: string }) {
  const [when, setWhen] = useState(from ?? nextSlot());
  const [pending, start] = useTransition();
  return (
    <Sheet open={open} onClose={onClose} label="Remarcar">
      <h2 className="pt-1 text-[1.375rem] font-semibold leading-7 tracking-[-0.026em] lg:pt-4">Remarcar</h2>
      <p className="mb-5 mt-1 text-tx2">{title}</p>
      <When value={when} onChange={setWhen} />
      <button type="button" disabled={pending} className="btn btn-gold mt-5 w-full" onClick={() => start(async () => {
        const r = await act(rescheduleAppointment(id, when));
        if (!r.ok) { toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); return; }
        onClose(); onDone?.(); toast(`Remarcado para ${labelDay(when.slice(0, 10)).toLowerCase()} às ${when.slice(11)}`);
      })}>{pending ? <span className="spin" /> : null}Remarcar para {labelDay(when.slice(0, 10)).toLowerCase()}, {when.slice(11)}</button>
    </Sheet>
  );
}
