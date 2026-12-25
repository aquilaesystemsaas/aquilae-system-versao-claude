"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { moveLead } from "@/app/app/leads/actions";
import { firstName } from "@/lib/crm";
import { WhatsAppIcon } from "../icons";
import { toast } from "../ui/feedback";

/** Quem foi chamado agora há pouco. Fica na memória da aba: a pessoa vai ao WhatsApp, volta e a pergunta está lá. */
export function useCalled(): [string | null, (id: string | null) => void] {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => { try { setId(sessionStorage.getItem("aq-chamou")); } catch { /* sem armazenamento */ } }, []);
  return [id, (v) => { try { if (v) sessionStorage.setItem("aq-chamou", v); else sessionStorage.removeItem("aq-chamou"); } catch { /* sem armazenamento */ } setId(v); }];
}

export function CallButton({ href, name, big = false, onCall }: { href: string; name: string; big?: boolean; onCall?: () => void }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`wa up ${big ? "wa-go" : ""}`} aria-label={`Chamar ${name} no WhatsApp`} onClick={() => { if (onCall) window.setTimeout(onCall, 500); }}>
      <WhatsAppIcon size={big ? 18 : 20} />{big && "Chamar"}
    </a>
  );
}

/** Depois de chamar: passar o lead para a próxima etapa com um toque. */
export function Nudge({ id, name, stage, onEnd }: { id: string; name: string; stage: { id: string; name: string }; onEnd: () => void }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="nudge up" role="group" aria-label={`Você chamou ${firstName(name)}`}>
      <span>Você chamou {firstName(name)}. Passar para {stage.name}?</span>
      <button type="button" onClick={onEnd}>Não</button>
      <button type="button" disabled={pending} onClick={() => start(async () => {
        const r = await moveLead(id, stage.id);
        if (!r.ok) { toast(r.error ?? "Não deu certo. Tente de novo.", { bad: true }); return; }
        onEnd(); router.refresh(); toast(`${firstName(name)} está em ${stage.name}`);
      })}>Passar</button>
    </div>
  );
}
