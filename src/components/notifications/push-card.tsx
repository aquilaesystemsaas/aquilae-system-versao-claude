"use client";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { disablePush, enablePush, pushState, type PushState } from "@/lib/push-client";
import { SmartphoneIcon } from "../icons";

/** Liga e desliga os avisos na tela deste aparelho. */
export function PushCard({ userId }: { userId: string }) {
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

  if (state === "loading") return <div className="panel h-28 motion-safe:animate-pulse" aria-hidden="true" />;
  const on = state === "on";
  return (
    <section className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6" aria-labelledby="push-t">
      <span className="kpi-icon shrink-0"><SmartphoneIcon size={20} /></span>
      <div className="min-w-0 flex-1">
        <h2 id="push-t" className="font-semibold">{on ? "Avisos ligados neste aparelho" : "Receba avisos na tela deste aparelho"}</h2>
        <div className="mt-1 text-sm text-muted">
          {on && <p>Eles chegam mesmo com a Aquilae fechada.</p>}
          {state === "off" && <p>Interessado novo, visita chegando ou tarefa atrasada: você fica sabendo na hora, mesmo com a Aquilae fechada.</p>}
          {state === "blocked" && <p>Os avisos da Aquilae estão bloqueados neste aparelho. Abra as configurações do navegador (ou do app Aquilae), entre em Notificações, escolha Permitir e volte aqui.</p>}
          {state === "unsupported" && <p>Este navegador não recebe avisos. No celular, use o Chrome no Android ou o Safari no iPhone. Os avisos continuam aparecendo no sino.</p>}
          {state === "ios-install" && (
            <>
              <p>No iPhone, primeiro coloque a Aquilae na tela de início:</p>
              <ol className="mt-1.5 list-decimal space-y-1 pl-5">
                <li>No Safari, toque em <strong>Compartilhar</strong>.</li>
                <li>Escolha <strong>Adicionar à Tela de Início</strong>.</li>
                <li>Abra a Aquilae pelo ícone novo e volte a esta tela.</li>
              </ol>
            </>
          )}
        </div>
        <p role="status" className="mt-1.5 text-sm font-medium text-accent empty:hidden">{msg}</p>
      </div>
      {state === "off" && <button type="button" className="btn btn-gold shrink-0" disabled={busy} onClick={turnOn}>{busy ? "Ligando..." : "Ligar avisos"}</button>}
      {on && (
        <div className="flex shrink-0 gap-2">
          <button type="button" className="chip-btn chip-main" disabled={busy} onClick={() => run(test)}>Enviar teste</button>
          <button type="button" className="chip-btn" disabled={busy} onClick={turnOff}>Desligar</button>
        </div>
      )}
      {state === "blocked" && <button type="button" className="chip-btn shrink-0" onClick={check}>Já permiti</button>}
    </section>
  );
}
