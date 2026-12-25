import Link from "next/link";
import { company } from "@/config/company";
import { CookieSettingsButton } from "./cookie-consent";
import { Logo } from "./logo";

const a = "flex min-h-10 items-center hover:text-tx";
export function SiteFooter() {
  return (
    <footer className="border-t border-hair bg-band text-[0.9375rem] text-tx2">
      <div className="mx-auto grid max-w-[72rem] grid-cols-2 gap-x-6 gap-y-8 px-5 py-10 md:grid-cols-[1.5fr_1fr_1fr] md:px-6 md:py-14">
        <div className="col-span-2 md:col-span-1"><Logo height={40} /><p className="mt-4 max-w-xs leading-6">Site, imóveis e clientes do corretor autônomo no mesmo lugar.</p></div>
        <nav aria-label="Produto"><p className="font-semibold text-tx">Produto</p><Link className={`mt-1 ${a}`} href="/#como-funciona">Como funciona</Link><Link className={a} href="/planos">Planos</Link><Link className={a} href="/cadastro">Criar conta</Link><Link className={a} href="/login">Entrar</Link></nav>
        <nav aria-label="Legal"><p className="font-semibold text-tx">Legal</p><Link className={`mt-1 ${a}`} href="/termos">Termos de uso</Link><Link className={a} href="/privacidade">Privacidade</Link><Link className={a} href="/cookies">Cookies</Link><Link className={a} href="/reembolso">Reembolso</Link><Link className={a} href="/privacidade/solicitacao">Seus dados</Link><CookieSettingsButton className={`${a} text-left`} /></nav>
      </div>
      <div className="border-t border-hair px-5 py-6 text-center text-sm">
        {company.legalName && <p className="mb-1.5">{[company.legalName, company.cnpj ? `CNPJ ${company.cnpj}` : null, company.address, company.email].filter(Boolean).join(", ")}</p>}
        <p>© {new Date().getFullYear()} Aquilae System</p>
      </div>
    </footer>
  );
}
