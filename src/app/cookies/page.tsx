import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, H2 } from "@/components/legal-page";
import { CookieSettingsButton } from "@/components/cookie-consent";

export const metadata: Metadata = { title: "Política de cookies" };

const rows = [
  ["Essenciais", "sb-*-auth-token", "Mantém você conectado de forma segura.", "Sessão / até 1 ano", "Sempre ativos"],
  ["Essenciais", "aq_entra", "Mostra a animação de chegada uma vez, logo depois que você entra na sua conta.", "15 minutos", "Sempre ativos"],
  ["Essenciais", "aq_consent", "Guarda a sua escolha sobre cookies.", "12 meses", "Sempre ativos"],
  ["Estatísticas", "Vercel Web Analytics", "Mede visitas e páginas mais vistas, de forma agregada, para melhorarmos o site.", "Conforme o provedor", "Só com consentimento"],
  ["Conteúdo de terceiros", "YouTube (youtube-nocookie.com)", "Exibe vídeos de imóveis. O YouTube pode usar cookies ao carregar o vídeo.", "Conforme o provedor", "Só com consentimento ou clique para carregar"],
];

const cols = ["Categoria", "Nome", "Finalidade", "Duração", "Condição"];

export default function Page() {
  return (
    <LegalPage title="Política de cookies">
      <p>Cookies são pequenos arquivos guardados no seu navegador. Usamos apenas os necessários para o site funcionar e, <strong>somente se você permitir</strong>, os de estatística e de conteúdo de terceiros.</p>

      <H2>Quais cookies usamos</H2>
      <div>
        <table className="w-full border-collapse text-left text-sm max-md:block">
          <caption className="sr-only">Lista de cookies e tecnologias similares</caption>
          <thead className="max-md:sr-only"><tr className="border-b border-line">{cols.map((h) => <th key={h} scope="col" className="py-2 pr-4 font-semibold">{h}</th>)}</tr></thead>
          <tbody className="max-md:block">{rows.map((r) => <tr key={r[1]} className="border-b border-line align-top max-md:block max-md:py-3">{r.map((c, i) => <td key={i} data-l={cols[i]} className="py-2.5 pr-4 max-md:grid max-md:grid-cols-[6rem_minmax(0,1fr)] max-md:gap-3 max-md:py-1 max-md:pr-0 max-md:before:font-semibold max-md:before:content-[attr(data-l)]">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>

      <H2>Como gerenciar</H2>
      <p>Na primeira visita mostramos um aviso em que você pode aceitar tudo, recusar o que não é essencial ou escolher categoria por categoria. Para mudar a escolha depois: <CookieSettingsButton />. Você também pode apagar ou bloquear cookies nas configurações do navegador, mas partes do site podem deixar de funcionar.</p>
      <p>Mais informações sobre o tratamento de dados estão na <Link href="/privacidade" className="font-medium underline">Política de privacidade</Link>.</p>
    </LegalPage>
  );
}
