import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeftIcon } from "../icons";

/** Topo de uma tela do painel: sempre na mesma posição e no mesmo tamanho. */
export function PageHead({ title, note, back, actions, children }: { title: ReactNode; note?: ReactNode; back?: { href: string; label: string }; actions?: ReactNode; children?: ReactNode }) {
  return (
    <header className="ph">
      {back && <Link href={back.href} className="ph-back"><ChevronLeftIcon size={18} />{back.label}</Link>}
      <div className="ph-row">
        <div className="min-w-0"><h1>{title}</h1>{note && <p>{note}</p>}</div>
        {actions && <div className="ph-act">{actions}</div>}
      </div>
      {children}
    </header>
  );
}

/** Título de uma parte da tela, com um caminho opcional à direita. */
export function SecHead({ title, href, link, id, right }: { title: ReactNode; href?: string; link?: string; id?: string; right?: ReactNode }) {
  return (
    <div className="sh">
      <h2 id={id}>{title}</h2>
      {href && <Link href={href}>{link}</Link>}
      {right}
    </div>
  );
}

/** Tela ou parte sem nada ainda: diz o que vai aparecer ali e como começar. */
export function Empty({ icon, title, text, children }: { icon?: ReactNode; title: string; text?: ReactNode; children?: ReactNode }) {
  return (
    <div className="empty">
      {icon && <span className="empty-i">{icon}</span>}
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {children && <div className="mt-4 flex flex-wrap justify-center gap-2.5">{children}</div>}
    </div>
  );
}
