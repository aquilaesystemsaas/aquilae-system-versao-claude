"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Sheet } from "./ui/sheet";
import { DownloadIcon } from "./icons";

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/* O navegador oferece a instalação uma vez só, logo que a página abre: o convite fica guardado para qualquer botão usar. */
let invite: BIP | null = null;
let done = false;
const subs = new Set<() => void>();
const tell = () => subs.forEach((f) => f());
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); invite = e as BIP; tell(); });
  window.addEventListener("appinstalled", () => { done = true; invite = null; tell(); });
}
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

/** Liga o aplicativo instalável (página sem internet e avisos no celular). Não desenha nada. */
export function AppWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => { /* sem suporte: o app continua funcionando como site */ });
    }
  }, []);
  return null;
}

/** "Instalar o app": convite do próprio navegador ou, sem ele, o passo a passo. Some quando já está instalado. */
export function InstallApp({ className = "", label = "Instalar o app", icon = false }: { className?: string; label?: ReactNode; icon?: boolean }) {
  const isDone = useSyncExternalStore(sub, () => done, () => true);
  const [installed, setInstalled] = useState(true); // começa escondido para evitar "piscar"
  const [ios, setIos] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
  }, []);
  if (installed || isDone) return null;

  async function click() {
    if (invite) { const e = invite; await e.prompt(); const r = await e.userChoice; if (r.outcome === "accepted") { invite = null; tell(); } return; }
    setOpen(true);
  }
  const steps = ios
    ? [<>Abra este site no <strong>Safari</strong>.</>, <>Toque em <strong>Compartilhar</strong>, o quadrado com a seta para cima.</>, <>Escolha <strong>Adicionar à Tela de Início</strong> e confirme.</>]
    : [<>No <strong>Chrome</strong>, toque no menu <strong>⋮</strong>, os três pontinhos.</>, <>Escolha <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.</>, <>Confirme. O ícone da Aquilae aparece junto com seus outros aplicativos.</>];
  return (
    <>
      <button type="button" onClick={click} className={className || "btn btn-gold w-full"}>{icon && <DownloadIcon size={20} />}{label}</button>
      <Sheet open={open} onClose={() => setOpen(false)} label="Instalar o app">
        <h2 className="pt-2 text-[1.375rem] font-semibold leading-7 tracking-[-0.026em] lg:pt-4">Instalar a Aquilae</h2>
        <ol className="mt-4 space-y-3.5">
          {steps.map((t, i) => <li key={i} className="flex gap-3"><span className="avatar h-7 w-7 text-[13px]">{i + 1}</span><span className="pt-0.5">{t}</span></li>)}
        </ol>
        <button type="button" className="btn btn-line mt-6 w-full" onClick={() => setOpen(false)}>Entendi</button>
      </Sheet>
    </>
  );
}
