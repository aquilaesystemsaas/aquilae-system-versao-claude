import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, H2, UL } from "@/components/legal-page";
import { company, val } from "@/config/company";

export const metadata: Metadata = { title: "Termos de uso" };

export default function Page() {
  return (
    <LegalPage title="Termos de uso">
      <p>Estes termos regulam o uso da plataforma <strong>{company.tradeName}</strong>, oferecida por {val(company.legalName)}, CNPJ {val(company.cnpj)}. Ao criar uma conta, você declara que leu e concorda com eles e com a <Link href="/privacidade" className="font-medium text-gold-dark underline">Política de privacidade</Link>.</p>

      <H2>1. O serviço</H2>
      <p>A {company.tradeName} oferece ferramentas para corretores de imóveis: site profissional, cadastro de imóveis, CRM, agenda e recursos relacionados, conforme o plano contratado. Recursos podem ser aprimorados, alterados ou descontinuados, com aviso prévio razoável quando houver impacto relevante.</p>

      <H2>2. Cadastro e conta</H2>
      <UL items={[
        "Você deve ser maior de 18 anos e fornecer informações verdadeiras e atualizadas.",
        "Você é responsável pela guarda da sua senha e pelas atividades realizadas na sua conta.",
        "Corretores devem manter registro ativo no CRECI e informá-lo nos anúncios, conforme as normas do COFECI/CRECI.",
      ]} />

      <H2>3. Planos, pagamento e cancelamento</H2>
      <p>Os valores e as condições de cada plano são informados antes da contratação. A cobrança é recorrente (mensal ou anual) até o cancelamento, que pode ser feito a qualquer momento na própria plataforma. Regras de arrependimento e reembolso estão na <Link href="/reembolso" className="font-medium text-gold-dark underline">Política de reembolso</Link>. A falta de pagamento pode levar à suspensão da conta após aviso.</p>

      <H2>4. Seu conteúdo e direitos de imagem</H2>
      <p>O conteúdo que você publica (textos, fotos, vídeos, dados de imóveis) continua sendo seu. Você concede à {company.tradeName} apenas a licença necessária para hospedar, exibir e operar o serviço.</p>
      <p>Ao enviar conteúdo, você declara e garante que:</p>
      <UL items={[
        "é o autor ou tem autorização do titular (proprietário, fotógrafo, construtora) para usar e divulgar as imagens e textos;",
        "tem autorização das pessoas que aparecem nas imagens, quando identificáveis, e dos proprietários para divulgar o imóvel;",
        "o conteúdo não viola direitos de terceiros, marcas, direitos autorais ou a privacidade de ninguém.",
      ]} />
      <p>Você responde por reclamações de terceiros sobre o conteúdo que publicou. Podemos remover conteúdo que viole estes termos ou a lei, após notificação fundamentada.</p>

      <H2>5. Regras para anúncios</H2>
      <UL items={[
        "As informações do anúncio (preço, metragem, localização, condições) devem ser verdadeiras, claras e atualizadas, conforme o Código de Defesa do Consumidor.",
        "É proibido publicar conteúdo discriminatório, enganoso, ilegal ou que exponha dados pessoais de terceiros sem base legal.",
        "É proibido cadastrar avaliações ou depoimentos falsos. Depoimentos exigem autorização de quem os deu.",
        "Dados de clientes e interessados devem ser tratados conforme a LGPD; você é o controlador desses dados.",
      ]} />

      <H2>6. Usos proibidos</H2>
      <p>Não é permitido: tentar acessar dados de outras contas; burlar limites do plano; enviar spam; usar a plataforma para fraude ou atividades ilegais; copiar ou revender o serviço sem autorização; sobrecarregar ou comprometer a segurança do sistema.</p>

      <H2>7. Propriedade intelectual</H2>
      <p>A plataforma, sua marca, interface e código são de propriedade da {company.tradeName} ou de seus licenciantes. Estes termos não transferem nenhum direito sobre eles, exceto o direito de uso conforme o plano contratado.</p>

      <H2>8. Disponibilidade e responsabilidade</H2>
      <p>Trabalhamos para manter o serviço disponível, mas podem ocorrer interrupções para manutenção ou por fatores fora do nosso controle. Na máxima extensão permitida em lei, nossa responsabilidade se limita aos danos diretos comprovados, não podendo exceder o valor pago pelo cliente nos 12 meses anteriores ao fato, e não abrange lucros cessantes ou negócios imobiliários não realizados. Isso não afasta direitos que a lei garante ao consumidor.</p>

      <H2>9. Suspensão e encerramento</H2>
      <p>Podemos suspender ou encerrar contas que violem estes termos, com aviso, exceto em casos de risco à segurança ou ordem legal. Você pode encerrar a conta quando quiser e solicitar a exportação ou exclusão dos seus dados.</p>

      <H2>10. Alterações</H2>
      <p>Podemos atualizar estes termos. Avisaremos com antecedência razoável sobre mudanças relevantes; continuar usando o serviço após a vigência significa concordância.</p>

      <H2>11. Lei aplicável e contato</H2>
      <p>Estes termos seguem as leis brasileiras. Fica eleito o foro do domicílio do consumidor para dirimir conflitos de consumo e, nos demais casos, o foro de {val(company.forum)}. Dúvidas: {val(company.email)}.</p>
    </LegalPage>
  );
}
