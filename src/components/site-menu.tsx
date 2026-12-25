"use client";
import Link from "next/link";
import { useState } from "react";
import { MenuIcon } from "./icons";
import { ThemeSegment } from "./theme-toggle";
import { Sheet } from "./ui/sheet";

/** Menu das páginas da Aquilae no celular. */
export function SiteMenu({ links, logged }: { links: { href: string; label: string }[]; logged: boolean }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button type="button" className="icb -mr-2" aria-label="Abrir o menu" aria-haspopup="dialog" onClick={() => setOpen(true)}><MenuIcon size={24} /></button>
      <Sheet open={open} onClose={close} label="Menu">
        <nav aria-label="Menu"><ul>{links.map((l) => <li key={l.href}><Link href={l.href} onClick={close} className="flex min-h-[3.25rem] items-center text-[1.1875rem] font-semibold tracking-[-0.02em]">{l.label}</Link></li>)}</ul></nav>
        <ThemeSegment className="mt-4" />
        <div className="mt-4 grid gap-2.5">{logged ? <Link href="/app" className="btn btn-gold">Abrir o painel</Link> : <><Link href="/cadastro" className="btn btn-gold">Criar minha conta</Link><Link href="/login" className="btn btn-line">Entrar</Link></>}</div>
      </Sheet>
    </>
  );
}
