"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { topicForPath } from "@/lib/help";

/** Botão "?" de todas as telas do painel: leva à explicação da tela atual. No celular fica no topo (inline), sem cobrir o conteúdo. */
export function HelpFab({ inline = false }: { inline?: boolean }) {
  const path = usePathname();
  if (path.startsWith("/app/ajuda")) return null;
  const t = topicForPath(path);
  return (
    <Link href={`/app/ajuda/${t.slug}`} aria-label={`Ajuda: ${t.title}`} title={`Ajuda: ${t.title}`}
      className={inline ? "flex h-10 w-10 items-center justify-center rounded-full border border-hair text-base font-semibold text-accent" : "lift fixed bottom-6 right-6 z-30 hidden h-11 w-11 items-center justify-center rounded-full border border-hair bg-band text-lg font-semibold text-accent shadow-lg lg:flex"}>
      ?
    </Link>
  );
}
