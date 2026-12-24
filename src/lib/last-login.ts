/** Guarda, só neste aparelho, qual foi o último jeito de entrar. Serve apenas para mostrar o selo "Último usado". */
export type LoginMethod = "google" | "email";
const KEY = "aq_last_login";

export function rememberLogin(method: LoginMethod) {
  try { localStorage.setItem(KEY, method); } catch { /* navegação privada: sem selo */ }
}

export function readLastLogin(): LoginMethod | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "google" || v === "email" ? v : null;
  } catch { return null; }
}
