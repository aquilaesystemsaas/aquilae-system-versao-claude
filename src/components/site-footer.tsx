import Link from "next/link";
import { Logo } from "./logo";
import { CookieSettingsButton } from "./cookie-consent";
import { company } from "@/config/company";

export function SiteFooter() {
  return (
    <footer className="zone-dark bg-ink text-paper/70">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-5 py-9 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] md:gap-10 md:py-14">
        <div className="col-span-2 space-y-3 md:col-span-1 md:space-y-4">
          <Logo height={40} />
          <p className="max-w-xs text-sm leading-relaxed">Site profissional, imóveis e clientes organizados em um só lugar, feitos para o corretor autônomo.</p>
        </div>
        <nav aria-label="Produto" className="space-y-2.5 text-sm md:space-y-3">
          <p className="font-semibold text-paper">Produto</p>
          <Link className="block hover:text-gold-light" href="/#funcionalidades">Funcionalidades</Link>
          <Link className="block hover:text-gold-light" href="/planos">Planos</Link>
          <Link className="block hover:text-gold-light" href="/cadastro">Criar conta</Link>
        </nav>
        <nav aria-label="Legal" className="space-y-2.5 text-sm md:space-y-3">
          <p className="font-semibold text-paper">Legal</p>
          <Link className="block hover:text-gold-light" href="/termos">Termos de uso</Link>
          <Link className="block hover:text-gold-light" href="/privacidade">Política de privacidade</Link>
          <Link className="block hover:text-gold-light" href="/cookies">Política de cookies</Link>
          <Link className="block hover:text-gold-light" href="/reembolso">Política de reembolso</Link>
          <Link className="block hover:text-gold-light" href="/privacidade/solicitacao">Seus dados (LGPD)</Link>
          <CookieSettingsButton className="block text-left hover:text-gold-light" />
        </nav>
      </div>
      <div className="border-t border-white/10 px-6 py-6 text-center text-xs text-paper/70">
        {company.legalName && (
          <p className="mb-2">{company.legalName}{company.cnpj ? ` · CNPJ ${company.cnpj}` : ""}{company.address ? ` · ${company.address}` : ""}{company.email ? ` · ${company.email}` : ""}</p>
        )}
        <p>© {new Date().getFullYear()} Aquilae System. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}
