"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { topicForPath } from "@/lib/help";

/** Botão "?" fixo em todas as telas do painel: leva à explicação da tela atual. */
export function HelpFab() {
  const path = usePathname();
  if (path.startsWith("/app/ajuda")) return null;
  const t = topicForPath(path);
  return (
    <Link href={`/app/ajuda/${t.slug}`} aria-label={`Ajuda: ${t.title}`} title={`Ajuda: ${t.title}`}
      className="lift zone-dark fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-ink text-lg font-semibold text-gold-light shadow-lg lg:bottom-6 lg:right-6">
      ?
    </Link>
  );
}
