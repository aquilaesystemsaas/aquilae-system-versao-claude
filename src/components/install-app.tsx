"use client";

import { useEffect, useRef, useState } from "react";

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Registra o service worker e oferece "Instalar app" (Chrome/Android) ou instruções (iPhone e demais). */
export function InstallApp({ className = "", label = "Instalar o app" }: { className?: string; label?: string }) {
  const [evt, setEvt] = useState<BIP | null>(null);
  const [installed, setInstalled] = useState(true); // começa escondido para evitar "piscar"
  const [ios, setIos] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const onPrompt = (e: Event) => { e.preventDefault(); setEvt(e as BIP); };
    const onInstalled = () => { setInstalled(true); setEvt(null); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => { /* sem suporte: o app continua funcionando como site */ });
    }
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  if (installed) return null;

  async function click() {
    if (evt) { await evt.prompt(); const r = await evt.userChoice; if (r.outcome === "accepted") setEvt(null); return; }
    dlg.current?.showModal();
  }

  return (
    <>
      <button type="button" onClick={click} className={className || "btn btn-gold w-full"}>{label}</button>
      <dialog ref={dlg} aria-labelledby="inst-t" className="m-auto w-[min(92vw,26rem)] rounded-2xl bg-white p-0 text-ink shadow-2xl backdrop:bg-black/60">
        <div className="space-y-4 p-6">
          <h2 id="inst-t" className="font-display text-2xl">Instalar o Aquilae</h2>
          {ios ? (
            <ol className="list-decimal space-y-2 pl-5 text-[15px]">
              <li>Abra este site no <strong>Safari</strong>.</li>
              <li>Toque no botão <strong>Compartilhar</strong> (quadrado com seta para cima).</li>
              <li>Escolha <strong>Adicionar à Tela de Início</strong> e confirme.</li>
            </ol>
          ) : (
            <ol className="list-decimal space-y-2 pl-5 text-[15px]">
              <li>No <strong>Chrome</strong>, toque no menu <strong>⋮</strong> (três pontinhos).</li>
              <li>Escolha <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.</li>
              <li>Confirme. O ícone do Aquilae aparece junto com seus outros aplicativos.</li>
            </ol>
          )}
          <button type="button" className="btn btn-dark w-full" onClick={() => dlg.current?.close()}>Entendi</button>
        </div>
      </dialog>
    </>
  );
}
