/**
 * Guarda, só neste aparelho, qual foi o último jeito de entrar. Serve apenas para o selo "Último usado".
 * A tentativa é anotada ao tocar no botão e só vira "último usado" quando a pessoa chega ao painel.
 */
export type LoginMethod = "google" | "email";
const KEY = "aq_last_login";
const TRY = "aq_login_try";
const valid = (v: string | null): LoginMethod | null => (v === "google" || v === "email" ? v : null);

export function rememberTry(method: LoginMethod) {
  try { localStorage.setItem(TRY, method); } catch { /* navegação privada: sem selo */ }
  // avisa o painel de que a pessoa acabou de entrar: ele mostra a animação de chegada uma vez (entrance.tsx)
  document.cookie = `aq_entra=1; path=/; max-age=900; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
}

export function commitLogin() {
  try {
    const v = valid(localStorage.getItem(TRY));
    if (v) localStorage.setItem(KEY, v);
    localStorage.removeItem(TRY);
  } catch { /* sem armazenamento */ }
}

export function readLastLogin(): LoginMethod | null {
  try { return valid(localStorage.getItem(KEY)); } catch { return null; }
}
