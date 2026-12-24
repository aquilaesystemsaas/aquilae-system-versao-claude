import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, H2, UL } from "@/components/legal-page";
import { company, val } from "@/config/company";

export const metadata: Metadata = { title: "Política de privacidade" };

export default function Page() {
  return (
    <LegalPage title="Política de privacidade">
      <p>Esta política explica como a <strong>{company.tradeName}</strong> trata dados pessoais, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 – LGPD).</p>

      <H2>1. Quem somos</H2>
      <p>Controladora dos dados dos corretores que usam a plataforma: {val(company.legalName)}, CNPJ {val(company.cnpj)}, com sede em {val(company.address)}. Canal de privacidade: {val(company.privacyEmail)}. Encarregado (DPO): {val(company.dpoName)}.</p>
      <p><strong>Papéis diferentes.</strong> Para os dados de contas de corretores (cadastro, cobrança, suporte) somos a controladora. Para os dados de clientes e interessados que o corretor recebe pelo próprio site ou cadastra no CRM, o <strong>corretor é o controlador</strong> e a {company.tradeName} atua como operadora, tratando os dados apenas para prestar o serviço.</p>

      <H2>2. Dados que coletamos e por quê</H2>
      <UL items={[
        <><strong>Cadastro do corretor:</strong> nome, e-mail, senha (armazenada de forma criptografada), telefone e WhatsApp (opcionais), CRECI e dados da empresa quando informados. Base legal: execução de contrato.</>,
        <><strong>Uso da plataforma:</strong> imóveis, fotos, textos e informações que você cadastra. Base legal: execução de contrato.</>,
        <><strong>Cobrança:</strong> plano, histórico e status de pagamento. Não armazenamos dados completos de cartão, que ficam com o provedor de pagamento. Base legal: execução de contrato e obrigação legal/fiscal.</>,
        <><strong>Segurança e registros de acesso:</strong> endereço IP, data e hora, navegador, para proteger contas e cumprir o Marco Civil da Internet (Lei nº 12.965/2014). Base legal: obrigação legal e legítimo interesse.</>,
        <><strong>Avisos no celular:</strong> somente se você ligar. Guardamos o endereço de aviso e o tipo do aparelho para enviar as notificações, e apagamos quando você desliga ou sai da conta. Base legal: consentimento.</>,
        <><strong>Estatísticas de uso do site:</strong> somente se você aceitar os cookies de estatística. Base legal: consentimento.</>,
        <><strong>Contato com suporte e pedidos de titular:</strong> nome, e-mail e a mensagem enviada. Base legal: legítimo interesse e cumprimento de obrigação legal.</>,
        <><strong>Comunicações de novidades e ofertas:</strong> somente se você marcar a opção. Base legal: consentimento, que pode ser retirado a qualquer momento.</>,
      ]} />
      <p>Coletamos apenas o que é necessário para cada finalidade. Não vendemos dados pessoais.</p>

      <H2>3. Com quem compartilhamos</H2>
      <p>Usamos fornecedores que tratam dados em nosso nome, como hospedagem e banco de dados (Supabase e Vercel), envio de e-mails, envio de avisos ao celular (serviços da Google, Apple, Mozilla ou Microsoft, conforme o seu navegador; o conteúdo vai criptografado) e processamento de pagamentos. Eles só podem usar os dados para prestar o serviço contratado. Também podemos compartilhar dados quando exigido por lei ou ordem de autoridade competente.</p>
      <p>Alguns fornecedores armazenam dados fora do Brasil. Nesses casos, adotamos as salvaguardas previstas na LGPD para transferência internacional.</p>

      <H2>4. Por quanto tempo guardamos</H2>
      <UL items={[
        "Dados da conta: enquanto a conta estiver ativa e, depois, pelo prazo necessário para cumprir obrigações legais e defender direitos (por exemplo, registros fiscais por 5 anos).",
        "Registros de acesso: 6 meses, conforme o Marco Civil da Internet.",
        "Após o encerramento da conta, os dados de uso são excluídos ou anonimizados em até 90 dias, salvo obrigação legal de guarda.",
      ]} />

      <H2>5. Seus direitos</H2>
      <p>Você pode, a qualquer momento, solicitar: confirmação de que tratamos seus dados; acesso; correção; anonimização, bloqueio ou eliminação de dados desnecessários; portabilidade; informação sobre compartilhamentos; eliminação dos dados tratados com consentimento; e revogação do consentimento. Use o <Link href="/privacidade/solicitacao" className="font-medium text-gold-dark underline">formulário de solicitação</Link> ou escreva para {val(company.privacyEmail)}. Respondemos em até 15 dias.</p>
      <p>Se você é cliente ou interessado de um corretor e quer exercer seus direitos sobre dados que ele recebeu, procure o corretor responsável; podemos ajudar a encaminhar o pedido. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</p>

      <H2>6. Segurança</H2>
      <p>Adotamos medidas técnicas e organizacionais como criptografia em trânsito, controle de acesso por conta e isolamento de dados entre corretores. Nenhum sistema é totalmente imune a falhas; em caso de incidente com risco relevante, comunicaremos os titulares e a ANPD conforme a lei.</p>

      <H2>7. Cookies</H2>
      <p>Veja a <Link href="/cookies" className="font-medium text-gold-dark underline">Política de cookies</Link>. Você escolhe quais categorias aceitar e pode mudar de ideia quando quiser.</p>

      <H2>8. Crianças e adolescentes</H2>
      <p>A plataforma é destinada a maiores de 18 anos e não coletamos intencionalmente dados de crianças e adolescentes.</p>

      <H2>9. Alterações</H2>
      <p>Podemos atualizar esta política. Mudanças relevantes serão informadas por e-mail ou aviso na plataforma, e a data de atualização ficará sempre no topo desta página.</p>
    </LegalPage>
  );
}
