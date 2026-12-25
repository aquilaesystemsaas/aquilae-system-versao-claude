"use client";

import { useState } from "react";
import { CheckIcon } from "./icons";
import { PASSWORD_MIN, passwordChecks } from "@/lib/password";

/** Campo de senha com a lista de regras que vai ficando marcada enquanto a pessoa digita. */
export function PasswordField({ id = "password", label = "Senha", name = "password" }: { id?: string; label?: string; name?: string }) {
  const [v, setV] = useState("");
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="lbl">{label}</label>
      <div className="relative">
        <input id={id} name={name} type={show ? "text" : "password"} autoComplete="new-password" minLength={PASSWORD_MIN} required value={v} onChange={(e) => setV(e.target.value)} className="field pr-20" aria-describedby={`${id}-rules`} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show} className="absolute inset-y-0 right-3 min-w-11 text-sm font-semibold text-tx2">{show ? "Ocultar" : "Mostrar"}</button>
      </div>
      <ul id={`${id}-rules`} className="mt-2 grid gap-x-4 gap-y-0.5 text-sm sm:grid-cols-2" aria-label="Regras da senha">
        {passwordChecks.map((c) => {
          const ok = c.ok(v);
          return (
            <li key={c.key} className={`flex items-center gap-1.5 ${ok ? "text-good" : "text-tx2"}`}>
              <span aria-hidden="true" className="inline-flex w-4 justify-center">{ok ? <CheckIcon size={15} strokeWidth={2.4} /> : <i className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />}</span>{c.label}<span className="sr-only">{ok ? " (cumprido)" : " (falta)"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
