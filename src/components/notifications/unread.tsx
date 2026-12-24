"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { syncPush } from "@/lib/push-client";

const Ctx = createContext(0);
export const useUnread = () => useContext(Ctx);

/** Mantém o contador do sino em dia: ao trocar de tela, ao voltar para o app, a cada minuto e quando chega um aviso. */
export function UnreadProvider({ userId, initial, children }: { userId: string; initial: number; children: React.ReactNode }) {
  const [n, setN] = useState(initial);
  const last = useRef(initial);
  const path = usePathname();
  const router = useRouter();

  const refresh = useCallback(async () => {
    if (document.visibilityState !== "visible") return;
    const { count, error } = await createClient().from("notifications").select("id", { count: "exact", head: true }).is("read_at", null);
    if (error || count === null) return;
    // chegou aviso novo com a tela aberta: atualiza também os números e listas da página
    if (count > last.current) router.refresh();
    last.current = count;
    setN(count);
  }, [router]);

  useEffect(() => { last.current = initial; setN(initial); }, [initial]);
  useEffect(() => { void refresh(); }, [path, refresh]);
  useEffect(() => {
    void syncPush(userId).catch(() => { /* tenta de novo na próxima abertura */ });
    const t = window.setInterval(refresh, 60_000);
    const onMsg = (e: MessageEvent) => { if (e.data?.type === "aq-aviso") void refresh(); };
    const onVis = () => { void refresh(); };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("aq-lidos", onVis);
    navigator.serviceWorker?.addEventListener("message", onMsg);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", onVis); window.removeEventListener("aq-lidos", onVis); navigator.serviceWorker?.removeEventListener("message", onMsg); };
  }, [userId, refresh]);

  // bolinha com o número no ícone do app instalado
  useEffect(() => {
    const nav = navigator as Navigator & { setAppBadge?: (n: number) => Promise<void>; clearAppBadge?: () => Promise<void> };
    if (n > 0) nav.setAppBadge?.(n).catch(() => {}); else nav.clearAppBadge?.().catch(() => {});
  }, [n]);

  return <Ctx.Provider value={n}>{children}</Ctx.Provider>;
}
