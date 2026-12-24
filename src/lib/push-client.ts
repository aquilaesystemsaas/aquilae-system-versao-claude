"use client";
import { createClient } from "@/lib/supabase/client";

/** Avisos no celular (Web Push), do lado do aparelho. */
export type PushState = "loading" | "unsupported" | "ios-install" | "blocked" | "off" | "on";
const FLAG = "aq_push_user"; // de quem são os avisos ligados neste aparelho

const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isInstalled = () => window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

const getFlag = () => { try { return localStorage.getItem(FLAG); } catch { return null; } };
const setFlag = (v: string | null) => { try { if (v) localStorage.setItem(FLAG, v); else localStorage.removeItem(FLAG); } catch { /* sem armazenamento */ } };

async function current(): Promise<PushSubscription | null> {
  const reg = await navigator.serviceWorker.getRegistration("/");
  return reg ? reg.pushManager.getSubscription() : null;
}

function deviceLabel() {
  const ua = navigator.userAgent;
  const os = /iphone/i.test(ua) ? "iPhone" : /ipad/i.test(ua) ? "iPad" : /android/i.test(ua) ? "Android" : /windows/i.test(ua) ? "Windows" : /mac os/i.test(ua) ? "Mac" : "Aparelho";
  const br = /edg\//i.test(ua) ? "Edge" : /samsungbrowser/i.test(ua) ? "Samsung" : /firefox|fxios/i.test(ua) ? "Firefox" : /chrome|crios/i.test(ua) ? "Chrome" : /safari/i.test(ua) ? "Safari" : "";
  return [os, br].filter(Boolean).join(" · ");
}

async function save(sub: PushSubscription) {
  const j = sub.toJSON();
  const { error } = await createClient().rpc("save_push_subscription", { p_endpoint: sub.endpoint, p_p256dh: j.keys?.p256dh ?? "", p_auth: j.keys?.auth ?? "", p_label: deviceLabel() });
  if (error) throw new Error(error.message);
}

export async function pushState(userId: string): Promise<PushState> {
  // no iPhone, o Safari só libera avisos depois de adicionar a Aquilae à tela de início
  if (isIos() && !isInstalled()) return "ios-install";
  if (!supported()) return "unsupported";
  if (Notification.permission === "denied") return "blocked";
  return Notification.permission === "granted" && getFlag() === userId && (await current()) ? "on" : "off";
}

export async function enablePush(userId: string): Promise<PushState> {
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return perm === "denied" ? "blocked" : "off";
  const { data: key } = await createClient().rpc("push_public_key");
  if (typeof key !== "string" || !key) throw new Error("sem chave");
  await navigator.serviceWorker.register("/sw.js");
  const reg = await navigator.serviceWorker.ready;
  const raw = Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(key.length / 4) * 4, "=")), (c) => c.charCodeAt(0));
  const old = await reg.pushManager.getSubscription();
  if (old && getFlag() !== userId) await old.unsubscribe();
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
  await save(sub);
  setFlag(userId);
  return "on";
}

/** Desliga neste aparelho. Também roda ao sair da conta, para os avisos não ficarem no celular de outra pessoa. */
export async function disablePush(): Promise<void> {
  setFlag(null);
  if (!supported()) return;
  const sub = await current();
  if (!sub) return;
  await createClient().from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
  await sub.unsubscribe();
}

/** Ao abrir o painel: confirma que o cadastro deste aparelho continua valendo (o navegador pode trocar o endereço). */
export async function syncPush(userId: string): Promise<void> {
  if (!supported() || Notification.permission !== "granted" || getFlag() !== userId) return;
  const sub = await current();
  if (sub) await save(sub);
  else await enablePush(userId);
}
