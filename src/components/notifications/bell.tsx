"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BellIcon } from "../icons";
import { useUnread } from "./unread";

/** Sino do topo com o número de avisos não lidos. */
export function Bell({ className = "" }: { className?: string }) {
  const n = useUnread();
  const on = usePathname().startsWith("/app/notificacoes");
  return (
    <Link href="/app/notificacoes" aria-current={on ? "page" : undefined} aria-label={n > 0 ? `Notificações: ${n} não ${n === 1 ? "lida" : "lidas"}` : "Notificações"}
      className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${on ? "border-gold bg-gold/15" : "border-hair hover:border-gold"} text-accent ${className}`}>
      <BellIcon size={20} className={n > 0 ? "bell-ring" : ""} key={n > 0 ? `n${n}` : "0"} />
      {n > 0 && <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 min-w-[1.25rem] rounded-full bg-gold px-1 text-center text-[11px] font-bold leading-5 text-ink ring-2 ring-[color:var(--c-band)]">{n > 9 ? "9+" : n}</span>}
    </Link>
  );
}
