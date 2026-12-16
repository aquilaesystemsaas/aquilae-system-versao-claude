import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, H2, UL } from "@/components/legal-page";
import { company, val } from "@/config/company";

export const metadata: Metadata = { title: "Política de reembolso" };

export default function Page() {
  return (
    <LegalPage title="Política de reembolso">
      <H2>1. Direito de arrependimento (7 dias)</H2>
      <p>Como a contratação é feita pela internet, você pode desistir em até <strong>7 dias corridos</strong> a partir da contratação ou da primeira cobrança, conforme o art. 49 do Código de Defesa do Consumidor, sem precisar justificar. Nesse caso devolvemos <strong>100% do valor pago</strong>, pelo mesmo meio de pagamento, em até 10 dias úteis.</p>

      <H2>2. Cancelamento depois dos 7 dias</H2>
      <UL items={[
        "Você pode cancelar a qualquer momento, sem multa, pela área Assinatura do painel.",
        "O acesso continua até o fim do período já pago, e não haverá novas cobranças.",
        "Planos anuais: ao renovar, você também tem 7 dias corridos para pedir o reembolso integral da renovação.",
        "Fora desses prazos, não há reembolso proporcional do período já iniciado, salvo falha do serviço atribuível a nós ou exigência legal.",
      ]} />

      <H2>3. Falhas no serviço</H2>
      <p>Se o serviço ficar indisponível ou deixar de entregar o que foi contratado por nossa responsabilidade, analisaremos o caso e poderemos oferecer crédito, abatimento ou reembolso proporcional.</p>

      <H2>4. Como pedir</H2>
      <p>Escreva para {val(company.email)} informando o e-mail da conta. Confirmamos o recebimento e damos retorno em até 5 dias úteis. Seus direitos como consumidor previstos em lei não são limitados por esta política.</p>
      <p>Veja também os <Link href="/termos" className="font-medium text-gold-dark underline">Termos de uso</Link>.</p>
    </LegalPage>
  );
}
