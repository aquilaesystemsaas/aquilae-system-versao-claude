import Link from "next/link";
import { MailIcon } from "./icons";
import { LastUsedBadge } from "./last-used";

/** Mesmo formato do botão do Google: abre a tela só com e-mail e senha. */
export function EmailLoginButton({ next }: { next: string }) {
  return (
    <Link href={next === "/app" ? "/login/email" : `/login/email?next=${encodeURIComponent(next)}`} className="btn-auth">
      <MailIcon size={20} />
      <span>Entrar com e-mail</span>
      <LastUsedBadge method="email" className="absolute -top-2.5 right-5" />
    </Link>
  );
}
