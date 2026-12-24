import Link from "next/link";
import { ChevronRightIcon, MailIcon } from "./icons";
import { LastUsedBadge } from "./last-used";

/** Mesmo formato do botão do Google: abre a tela só com e-mail e senha. */
export function EmailLoginButton({ next }: { next: string }) {
  return (
    <Link href={next === "/app" ? "/login/email" : `/login/email?next=${encodeURIComponent(next)}`} className="btn-auth">
      <span className="flex min-w-[11.5rem] items-center gap-4"><MailIcon size={22} className="shrink-0" />Entrar com e-mail</span>
      <ChevronRightIcon size={18} className="chev absolute right-5" />
      <LastUsedBadge method="email" className="absolute -top-3 right-5" />
    </Link>
  );
}
