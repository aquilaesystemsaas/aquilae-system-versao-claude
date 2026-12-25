"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BellIcon } from "../icons";
import { useUnread } from "./unread";

/** Sino do topo. O ponto dourado diz que há aviso novo; o número vai no rótulo para leitores de tela. */
export function Bell() {
  const n = useUnread();
  const on = usePathname().startsWith("/app/notificacoes");
  return (
    <Link href="/app/notificacoes" aria-current={on ? "page" : undefined} className="icb" aria-label={n > 0 ? `Avisos: ${n} ${n === 1 ? "novo" : "novos"}` : "Avisos"} title="Avisos">
      <BellIcon size={22} className={n > 0 ? "bell-ring" : ""} key={n > 0 ? `n${n}` : "0"} />
      {n > 0 && <i aria-hidden="true" className="icb-dot" />}
    </Link>
  );
}
