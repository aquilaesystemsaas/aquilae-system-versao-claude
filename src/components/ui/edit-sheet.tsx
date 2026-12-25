"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "./feedback";
import { Sheet } from "./sheet";

const Close = createContext<(() => void) | null>(null);

/** Botão que abre um formulário numa folha. O formulário fecha a folha sozinho depois de salvar (useSaved). */
export function EditSheet({ label, title, text, trigger, className, children, wide }: { label: string; title: string; text?: string; trigger: ReactNode; className?: string; children: ReactNode; wide?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" aria-label={label} onClick={() => setOpen(true)}>{trigger}</button>
      <Sheet open={open} onClose={() => setOpen(false)} label={title} wide={wide}>
        <div className="mb-5 pt-1 lg:pt-4"><h2 className="text-[1.375rem] font-semibold leading-7 tracking-[-0.026em]">{title}</h2>{text && <p className="mt-1 text-tx2">{text}</p>}</div>
        <Close.Provider value={() => setOpen(false)}>{children}</Close.Provider>
      </Sheet>
    </>
  );
}

/** Quando a ação volta com mensagem de sucesso: mostra o aviso rápido e fecha a folha, se houver. */
export function useSaved(state: { error?: string; message?: string } | undefined | null) {
  const close = useContext(Close);
  const last = useRef<unknown>(null);
  useEffect(() => {
    if (!state?.message || last.current === state) return;
    last.current = state;
    toast(state.message.replace(/\.$/, "")); close?.();
  }, [state, close]);
}
