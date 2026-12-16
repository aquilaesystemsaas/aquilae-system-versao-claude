"use client";

export type Consent = { v: 1; analytics: boolean; embeds: boolean; ts: number };
const NAME = "aq_consent";
export const CONSENT_EVENT = "aq-consent-change";
export const OPEN_EVENT = "aq-open-cookie-settings";

export function readConsent(): Consent | null {
  try {
    const m = document.cookie.split("; ").find((c) => c.startsWith(NAME + "="));
    if (!m) return null;
    const c = JSON.parse(decodeURIComponent(m.slice(NAME.length + 1)));
    return c && c.v === 1 ? c : null;
  } catch {
    return null;
  }
}

export function saveConsent(c: Pick<Consent, "analytics" | "embeds">) {
  const value: Consent = { v: 1, ...c, ts: Date.now() };
  try {
    document.cookie = `${NAME}=${encodeURIComponent(JSON.stringify(value))}; Max-Age=${60 * 60 * 24 * 365}; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  } catch { /* sem cookies: a escolha vale só nesta página */ }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}
