"use client";
import { createContext, useContext, useTransition, type FormHTMLAttributes, type Ref } from "react";

const Busy = createContext(false);
/** Verdadeiro enquanto o formulário em volta está sendo enviado. */
export const useFormBusy = () => useContext(Busy);

/**
 * Formulário ligado a uma ação do servidor.
 * O React limpa os campos depois de cada envio, mesmo quando a resposta é um erro. Aqui o envio é feito à mão
 * para que tudo o que a pessoa digitou continue no lugar. Sem JavaScript, o envio normal continua valendo.
 */
export function ActionForm({ action, onSubmit, children, ...rest }: Omit<FormHTMLAttributes<HTMLFormElement>, "action"> & { action: (fd: FormData) => void; ref?: Ref<HTMLFormElement> }) {
  const [busy, start] = useTransition();
  return (
    <form {...rest} action={action} onSubmit={(e) => {
      onSubmit?.(e);
      if (e.defaultPrevented) return;
      e.preventDefault();
      if (busy) return;
      const fd = new FormData(e.currentTarget);
      start(() => action(fd));
    }}>
      <Busy.Provider value={busy}>{children}</Busy.Provider>
    </form>
  );
}
