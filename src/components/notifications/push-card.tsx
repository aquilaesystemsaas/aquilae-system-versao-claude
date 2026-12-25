"use client";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { disablePush, enablePush, pushState, type PushState } from "@/lib/push-client";
import { SmartphoneIcon } from "../icons";

/** Liga e desliga os avisos na tela deste aparelho. */
export function PushCard({ userId, bare = false }: { userId: string; bare?: boolean }) {
  const [state, setState] = useState<PushState>("loading");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const check = useCallback(() => { pushState(userId).then(setState).catch(() => setState("unsupported")); }, [userId]);
  useEffect(() => { check(); }, [check]);

  async function run(fn: () => Promise<string>) {
    setBusy(true); setMsg("");
    try { setMsg(await fn()); } catch { setMsg("Não foi possível agora. Confira a internet e tente de novo."); }
    setBusy(false);
  }
  const test = async () => {
    const { data, error } = await createClient().rpc("send_test_notification");
    if (error) throw error;
    window.dispatchEvent(new Event("aq-lidos"));
    return data ? "Aviso de teste enviado. Ele chega em alguns segundos." : "Espere uns segundos para enviar outro teste.";
  };
  const turnOn = () => run(async () => {
    const s = await enablePush(userId);
    setState(s);
    if (s === "on") return test();
    return s === "blocked" ? "" : "Para receber, toque em “Permitir” quando o aparelho perguntar.";
  });
  const turnOff = () => run(async () => { await disablePush(); setState("off"); return "Avisos desligados neste aparelho."; });

  if (state === "loading") return bare ? <div className="py-3.5"><div className="sk h-9" aria-hidden="true" /></div> : <div className="sk h-[4.75rem] !rounded-[1.375rem]" aria-hidden="true" />;
  const on = state === "on";
  return (
    <section className={bare ? "" : "panel px-4 py-3.5 sm:px-5"} aria-labelledby="push-t">
      <div className={bare ? "set-r" : "grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-3.5"}>
        {bare ? <SmartphoneIcon size={22} /> : <span className={`thumb flex h-11 w-11 items-center justify-center ${on ? "text-good" : "text-tx2"}`}><SmartphoneIcon size={21} /></span>}
        <div className="min-w-0"><h2 id="push-t" className="text-base font-semibold leading-snug">{on ? "Avisos ligados neste aparelho" : "Avisos neste aparelho"}</h2><p className="hint">{on ? "Chegam mesmo com a Aquilae fechada" : "Lead, visita e atraso na hora"}</p></div>
        {(on || state === "off") && <button type="button" role="switch" aria-checked={on} aria-label="Receber avisos neste aparelho" className="switch" disabled={busy} onClick={() => void (on ? turnOff() : turnOn())}><span /></button>}
      </div>
      {!on && state !== "off" && (
        <div className={`rounded-2xl bg-soft px-4 py-3 text-sm text-tx2 ${bare ? "mb-3.5" : "mt-3"}`}>
          {state === "blocked" && <><p>Os avisos da Aquilae estão bloqueados neste aparelho. Abra as configurações do navegador (ou do app Aquilae), entre em Notificações, escolha Permitir e volte aqui.</p><button type="button" className="mini mt-3 text-tx" onClick={check}>Já permiti</button></>}
          {state === "unsupported" && <p>Este navegador não recebe avisos. No celular, use o Chrome no Android ou o Safari no iPhone. Os avisos continuam aparecendo aqui e no sino.</p>}
          {state === "ios-install" && (
            <>
              <p>No iPhone, primeiro coloque a Aquilae na tela de início:</p>
              <ol className="mt-1.5 list-decimal space-y-1 pl-5"><li>No Safari, toque em <strong>Compartilhar</strong>.</li><li>Escolha <strong>Adicionar à Tela de Início</strong>.</li><li>Abra a Aquilae pelo ícone novo e volte a esta tela.</li></ol>
            </>
          )}
        </div>
      )}
      <div className={`flex flex-wrap items-center gap-3 ${bare ? (on || msg ? "pb-3.5 pl-[2.375rem]" : "") : on || msg ? "mt-3" : ""}`}>
        {on && <button type="button" className="mini" disabled={busy} onClick={() => run(test)}>Enviar teste</button>}
        <p role="status" className="min-w-0 flex-1 text-sm font-semibold text-tx2 empty:hidden">{msg}</p>
      </div>
    </section>
  );
}
