"use client";

import { useState } from "react";
import { PASSWORD_MIN, passwordChecks } from "@/lib/password";

/** Campo de senha com a lista de regras que vai ficando marcada enquanto a pessoa digita. */
export function PasswordField({ id = "password", label = "Senha", name = "password" }: { id?: string; label?: string; name?: string }) {
  const [v, setV] = useState("");
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="relative">
        <input id={id} name={name} type={show ? "text" : "password"} autoComplete="new-password" minLength={PASSWORD_MIN} required value={v} onChange={(e) => setV(e.target.value)} className="field pr-20" aria-describedby={`${id}-rules`} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show} className="absolute inset-y-0 right-3 min-w-11 text-sm text-gold-dark underline">{show ? "Ocultar" : "Mostrar"}</button>
      </div>
      <ul id={`${id}-rules`} className="grid gap-x-4 text-sm sm:grid-cols-2" aria-label="Regras da senha">
        {passwordChecks.map((c) => {
          const ok = c.ok(v);
          return (
            <li key={c.key} className={ok ? "text-emerald-800" : "text-muted"}>
              <span aria-hidden="true">{ok ? "✓" : "○"}</span> {c.label}<span className="sr-only">{ok ? " (cumprido)" : " (falta)"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
