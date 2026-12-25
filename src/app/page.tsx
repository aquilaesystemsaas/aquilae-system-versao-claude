import Link from "next/link";
import { AutoScroll } from "@/components/auto-scroll";
import { BrandBackdrop } from "@/components/brand-backdrop";
import { City } from "@/components/city";
import { DayTour, Shot, type DayStep } from "@/components/day-tour";
import { BellIcon, ChartIcon, CheckIcon, ChevronDownIcon, KeyIcon, PlayIcon, ShieldIcon, SmartphoneIcon, UsersIcon } from "@/components/icons";
import { PlansSection } from "@/components/plans-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { VslPlayer } from "@/components/vsl-player";

const day: DayStep[] = [
  { time: "9:10", title: "Chega um recado pelo site", text: "O lead entra sozinho, já com o imóvel que a pessoa quer. Um toque e o WhatsApp abre.", shot: "leads" },
  { time: "11:00", title: "A visita terminou. Como foi?", text: "A Aquilae pergunta e guarda a resposta no histórico do cliente.", shot: "agenda" },
  { time: "15:30", title: "Sai a proposta", text: "A negociação muda de etapa com um toque e a comissão se calcula sozinha.", shot: "negocio" },
  { time: "17:00", title: "Hora da próxima visita", text: "A casa, o cliente e a rota abrem a sua tela. Não precisa procurar nada.", shot: "inicio" },
  { time: "18:20", title: "Caiu o aluguel", text: "Toque em Recebi. Se atrasar, o lembrete para o inquilino já sai escrito.", shot: "alugueis" },
];
const site = ["Cinco modelos e as cores que você quiser", "Busca, fotos em tela cheia, vídeo e mapa em cada imóvel", "Botão do WhatsApp sempre à mão", "O proprietário pede avaliação e manda as fotos por ali"];
const more = [
  { Icon: UsersIcon, title: "Contatos com memória", text: "O histórico de cada conversa e quais dos seus imóveis combinam com o que a pessoa procura." },
  { Icon: KeyIcon, title: "Aluguéis em dia", text: "Quem paga, quanto e quando vence. Você recebe o aviso antes e depois do vencimento." },
  { Icon: BellIcon, title: "Avisos no celular", text: "Lead novo, visita chegando e aluguel atrasado aparecem na tela, mesmo com a Aquilae fechada." },
  { Icon: ChartIcon, title: "Números que se explicam", text: "De onde vêm os leads, quais imóveis chamam mais e quanto entrou de comissão." },
  { Icon: SmartphoneIcon, title: "Vira aplicativo", text: "Instala no Android e no iPhone direto pelo navegador, sem loja." },
  { Icon: ShieldIcon, title: "Uma carteira só sua", text: "Seus contatos ficam separados dos de outros corretores, e você baixa uma cópia quando quiser." },
];
const faqs = [
  { q: "A Aquilae é só para corretor autônomo?", a: "Ela foi pensada para quem trabalha sozinho. Uma imobiliária pequena também pode usar, mas o foco do produto é o corretor autônomo." },
  { q: "Preciso saber programar?", a: "Não. O site e o painel foram feitos para quem não tem conhecimento técnico." },
  { q: "Funciona no celular?", a: "Sim. O painel foi desenhado primeiro para o celular e pode ser instalado como um aplicativo." },
  { q: "Posso usar meu próprio domínio?", a: "Sim, nos planos que incluem domínio próprio. Você também recebe um endereço da Aquilae." },
  { q: "Meus clientes ficam separados dos de outros corretores?", a: "Sim. Cada conta tem seu espaço isolado, e ninguém acessa os dados de outro corretor." },
  { q: "Posso cancelar quando quiser?", a: "Pode. É só falar com o suporte." },
];

export default function HomePage() {
  return (
    <>
      <AutoScroll />
      <div className="relative isolate overflow-hidden bg-band text-tx">
        <SiteHeader />
        <main id="conteudo">
          <section className="relative isolate overflow-hidden" aria-labelledby="titulo"><City veil="hero" /><BrandBackdrop wide mark="none" corners="top" /><div className="mx-auto grid max-w-[72rem] items-center gap-10 px-5 pt-28 md:px-6 md:pt-36 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:pb-10">
            <div className="hero-rise lg:pb-16">
              <h1 id="titulo" className="font-display text-[2.625rem] leading-[2.8125rem] sm:text-[3.25rem] sm:leading-[3.5rem] xl:text-[4rem] xl:leading-[4.25rem]">O escritório inteiro de quem trabalha sozinho</h1>
              <p className="mt-5 max-w-[31rem] text-[1.0625rem] leading-7 text-tx2 md:text-lg md:leading-8">Um site com o seu nome para o cliente e um painel simples para você. Imóveis, leads, visitas e comissões no mesmo lugar.</p>
              <div className="mt-7 flex flex-wrap gap-2.5">
                <Link href="/cadastro" className="btn btn-gold !min-h-[3.25rem] !px-[1.125rem] sm:!px-6">Criar minha conta</Link>
                <Link href="#video" className="btn btn-line !min-h-[3.25rem] !px-4 sm:!px-5"><PlayIcon size={18} />Ver o vídeo</Link>
              </div>
            </div>
            {/* o site que o cliente vê e o painel que o corretor usa, lado a lado: um não cobre o texto do outro */}
            <div className="hero-rise mx-auto flex w-full max-w-[26rem] items-start justify-between pb-12 lg:max-w-[33rem] lg:pb-0" style={{ animationDelay: "0.12s" }}>
              <div className="phone mt-14 w-[46%] !rounded-[1.75rem] !p-1.5 [&>div]:!rounded-[1.4375rem] lg:mt-24"><div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/telas/site.webp" width={640} height={1385} alt="Site de um corretor feito com a Aquilae" loading="lazy" decoding="async" />
              </div></div>
              <div className="phone w-[51.5%] !rounded-[2rem] !p-1.5 [&>div]:!rounded-[1.625rem]"><div><Shot name="inicio" alt="Tela de início do painel, com a próxima visita do dia" /></div></div>
            </div>
          </div></section>

          <section id="video" className="relative scroll-mt-4 border-t border-hair bg-band px-5 pb-16 pt-12 md:px-6 md:pb-28 md:pt-20" aria-labelledby="video-titulo">
            <div className="mx-auto max-w-[56rem]">
              <h2 id="video-titulo" className="pg-h mb-7 md:mb-10 md:text-center">A Aquilae em menos de 2 minutos</h2>
              <VslPlayer />
            </div>
          </section>
        </main>
      </div>

      <section id="como-funciona" className="overflow-hidden" aria-labelledby="dia-titulo">
        <div className="pg">
          <h2 id="dia-titulo" className="pg-h max-w-[40rem]">Um dia de trabalho, do primeiro recado à comissão</h2>
          <p className="mb-8 mt-4 max-w-[34rem] text-lg leading-7 text-tx2 lg:mb-10">Cada coisa aparece na hora certa e se resolve com um toque.</p>
          <DayTour steps={day} />
          <p className="mt-6 text-sm text-muted lg:mt-10">Telas reais da Aquilae, com dados de exemplo.</p>
        </div>
      </section>

      <section className="zone-dark relative isolate overflow-hidden bg-[color:var(--c-bg)] text-[#EDF1F7]" aria-labelledby="site-titulo">
        <City veil="deep" />
        <div className="pg grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <h2 id="site-titulo" className="pg-h">Um site com o seu nome, sem chamar programador</h2>
            <p className="mt-4 max-w-[30rem] text-lg leading-7 text-[#AEBAC9]">Você cadastra o imóvel uma vez e ele aparece no painel e no site.</p>
            <ul className="mt-6 space-y-3">{site.map((t) => <li key={t} className="flex items-start gap-3"><CheckIcon size={21} strokeWidth={2.2} className="mt-0.5 flex-none text-[#D3C08F]" />{t}</li>)}</ul>
          </div>
          <div className="relative pb-10 pr-6 sm:pr-16">
            {/* eslint-disable @next/next/no-img-element */}
            <img src="/telas/sitepc.webp" width={1280} height={800} alt="O mesmo site aberto no computador" loading="lazy" decoding="async" className="w-full rounded-2xl shadow-[0_0_0_1px_rgba(163,187,219,.24),0_40px_70px_-34px_rgba(0,0,0,.8)] md:rounded-3xl" />
            <div className="phone absolute bottom-0 right-0 w-[7.5rem] !rounded-[1.375rem] !p-1 sm:w-[11rem] sm:!rounded-[1.875rem] [&>div]:!rounded-[1.125rem] sm:[&>div]:!rounded-[1.625rem]"><div><img src="/telas/imovel.webp" width={640} height={1385} alt="Página de um imóvel no celular, com preço e botão para falar" loading="lazy" decoding="async" /></div></div>
            {/* eslint-enable @next/next/no-img-element */}
          </div>
        </div>
      </section>

      <section id="funcionalidades" aria-labelledby="mais-titulo">
        <div className="pg">
          <h2 id="mais-titulo" className="pg-h max-w-[34rem]">O que mais vem junto</h2>
          <ul className="mt-8 grid gap-x-14 md:mt-12 md:grid-cols-2">{more.map((m) => <li key={m.title} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-4 border-t border-line py-6"><m.Icon size={24} className="mt-0.5 text-[color:var(--c-goldline)]" /><div><h3 className="text-[1.1875rem] font-semibold leading-7 tracking-[-0.022em]">{m.title}</h3><p className="mt-1 text-tx2">{m.text}</p></div></li>)}</ul>
        </div>
      </section>

      <section id="planos" className="scroll-mt-4 bg-alt" aria-labelledby="planos-titulo"><div className="pg"><h2 id="planos-titulo" className="pg-h mb-7 md:mb-12 md:text-center">Planos</h2><PlansSection /></div></section>

      <section id="duvidas" aria-labelledby="duvidas-titulo">
        <div className="pg grid gap-6 lg:grid-cols-[0.7fr_1fr] lg:gap-16">
          <h2 id="duvidas-titulo" className="pg-h">Dúvidas frequentes</h2>
          <div className="faq divide-y divide-line border-y border-line">{faqs.map((f) => <details key={f.q} name="faq"><summary>{f.q}<ChevronDownIcon size={20} /></summary><p className="max-w-[38rem] pb-6 text-tx2">{f.a}</p></details>)}</div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-band text-tx" aria-labelledby="fim-titulo">
        <City veil="end" />
        <div className="mx-auto max-w-[44rem] px-5 py-20 text-center md:py-32">
          <h2 id="fim-titulo" className="pg-h md:!text-[3.25rem] md:!leading-[3.625rem]">Seu escritório digital, pronto para atender</h2>
          <Link href="/cadastro" className="btn btn-gold mt-8 !min-h-[3.25rem] !px-7">Criar minha conta</Link>
        </div>
      </section>
      <SiteFooter />
    </>
  );
}
