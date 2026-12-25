import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicSite, siteBase } from "@/lib/site";
import { LEGAL_DATE_LABEL } from "@/config/company";
import { getSiteUrl } from "@/lib/site-url";

export const revalidate = 300;
export const metadata: Metadata = { title: "Política de privacidade" };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getPublicSite(slug);
  if (!site) notFound();
  const base = await siteBase(slug);
  const name = site.agency_name || site.broker_name || site.title;
  const contact = [site.contact_email, site.contact_phone || site.whatsapp].filter(Boolean).join(" ou ") || "pelos canais de contato deste site";
  const h2 = "pt-6 text-[1.375rem] leading-7";

  return (
    <div className="mx-auto max-w-[44rem] space-y-4 px-5 py-10 leading-7 text-tx2 [&_h2]:text-tx [&_strong]:text-tx md:px-6 md:py-14">
      <h1 className="text-[2rem] leading-[2.375rem] text-tx md:text-[2.75rem] md:leading-[3rem]">Política de privacidade</h1>
      <p className="text-[0.9375rem]">Última atualização: {LEGAL_DATE_LABEL}</p>

      <h2 className={h2}>Quem é responsável pelos seus dados</h2>
      <p>O responsável (controlador) pelos dados que você informa neste site é <strong>{site.broker_name || name}</strong>{site.agency_name ? ` (${site.agency_name})` : ""}{site.creci ? `, CRECI ${site.creci}` : ""}{site.address ? `, ${site.address}` : ""}. Contato: {contact}.</p>
      <p>A plataforma Aquilae System fornece a tecnologia deste site e armazena os dados em nome do corretor, como operadora, sem usá-los para outros fins.</p>

      <h2 className={h2}>Quais dados coletamos e para quê</h2>
      <ul className="list-disc space-y-1.5 pl-6">
        <li><strong>Formulários de contato:</strong> nome, WhatsApp/telefone e/ou e-mail e a mensagem enviada, para responder ao seu pedido e apresentar imóveis do seu interesse. Base legal: seu consentimento e procedimentos preliminares a um contrato.</li>
        <li><strong>Estatísticas de acesso:</strong> apenas se você aceitar os cookies de estatística.</li>
        <li><strong>Conteúdo de terceiros</strong> (mapas e vídeos): só são carregados com a sua permissão.</li>
      </ul>
      <p>Coletamos somente o necessário e não vendemos seus dados.</p>

      <h2 className={h2}>Compartilhamento e guarda</h2>
      <p>Seus dados podem ser tratados por fornecedores de hospedagem e banco de dados que atuam em nome do corretor. Guardamos os dados enquanto durar o atendimento e por até 24 meses depois, salvo se a lei exigir prazo maior ou se houver negócio em andamento.</p>

      <h2 className={h2}>Seus direitos</h2>
      <p>Você pode pedir acesso, correção, exclusão, portabilidade, informações sobre compartilhamento e a revogação do consentimento, a qualquer momento, falando com o corretor: {contact}. Também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</p>

      <h2 className={h2}>Cookies</h2>
      <p>Usamos cookies essenciais para o funcionamento do site e, com seu consentimento, de estatística e conteúdo de terceiros. Para mudar sua escolha use “Preferências de cookies” no rodapé. Detalhes na <a href={`${getSiteUrl()}/cookies`} className="font-medium underline">Política de cookies da plataforma</a>.</p>

      <p className="pt-4"><Link href={base || "/"} className="font-semibold underline">Voltar ao início</Link></p>
    </div>
  );
}
