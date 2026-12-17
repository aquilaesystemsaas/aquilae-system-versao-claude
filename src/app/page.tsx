import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PlansSection } from "@/components/plans-section";

const features = [
  { title: "Site profissional próprio", text: "Um endereço só seu, com imóveis, apresentação e formulários de contato, sem precisar de programador." },
  { title: "Gestão de imóveis", text: "Cadastre fotos, preço, características e localização. Publique ou oculte com um clique." },
  { title: "CRM e leads", text: "Cada contato que chega pelo site cai no seu funil, do primeiro contato ao fechamento." },
  { title: "Agenda e tarefas", text: "Visitas, reuniões e lembretes ligados ao cliente e ao imóvel certos." },
  { title: "Indicadores reais", text: "Veja leads, visitas e negócios calculados a partir do que você realmente registrou." },
  { title: "Editor visual", text: "Arraste seções, troque cores e fontes e veja o resultado no computador e no celular." },
];

const steps = [
  { title: "Crie sua conta", text: "Escolha um plano, confirme o e-mail e entre no painel." },
  { title: "Cadastre seus imóveis", text: "Envie as fotos e preencha os dados. O site se atualiza sozinho." },
  { title: "Personalize seu site", text: "Defina cores, textos e o endereço que seus clientes vão acessar." },
  { title: "Receba e acompanhe clientes", text: "Os contatos chegam ao CRM e você avisa o cliente na hora." },
];

const faqs = [
  { q: "Preciso saber programar?", a: "Não. O site e o painel foram pensados para quem não tem conhecimento técnico." },
  { q: "Posso usar meu próprio domínio?", a: "Sim, nos planos que incluem domínio próprio. Você também recebe um endereço gratuito da Aquilae." },
  { q: "Meus clientes ficam separados dos de outros corretores?", a: "Sim. Cada conta tem seu espaço isolado, e ninguém acessa os dados de outro corretor." },
  { q: "Posso cancelar quando quiser?", a: "Pode. Você gerencia a assinatura direto no painel." },
];

export default function HomePage() {
  return (
    <>
      <section id="conteudo" className="zone-dark relative overflow-hidden bg-ink text-paper">
        <SiteHeader />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-28 sm:px-6 md:pt-40 md:pb-24 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:pb-32">
          <div className="hero-rise">
            <h1 className="font-display text-[2.1rem] leading-[1.15] sm:text-5xl md:text-6xl">
              Seu site, seus imóveis e seus clientes. <span className="text-gold-light">Tudo no mesmo lugar.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-paper/75 md:mt-6 md:text-lg">
              A Aquilae dá ao corretor autônomo um site profissional e um painel para organizar imóveis, contatos e visitas.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap md:mt-10 md:gap-4">
              <Link href="/cadastro" className="btn btn-gold">Começar agora</Link>
              <Link href="/#funcionalidades" className="btn btn-ghost-light">Conhecer a plataforma</Link>
            </div>
          </div>

          {/* Composição: site do corretor (computador no desktop, celular em tela pequena) */}
          <div className="hero-rise relative mx-auto w-full max-w-[16rem] lg:max-w-none" style={{ animationDelay: "0.15s" }} aria-hidden="true">
            <div className="hidden overflow-hidden rounded-2xl border border-white/10 bg-ink-2 lg:block">
              <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" /><span className="h-2.5 w-2.5 rounded-full bg-white/20" /><span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="ml-4 rounded-full bg-white/5 px-3 py-1 text-[11px] text-paper/50">marina.aquilae.com.br</span>
              </div>
              <div className="space-y-4 p-5">
                <div className="h-36 rounded-xl bg-white/[0.06]" />
                <div className="h-3 w-2/3 rounded bg-white/15" />
                <div className="h-3 w-1/2 rounded bg-white/10" />
                <div className="grid grid-cols-3 gap-3 pt-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="space-y-2">
                      <div className="h-16 rounded-lg bg-white/10" />
                      <div className="h-2 w-4/5 rounded bg-white/15" />
                      <div className="h-2 w-2/5 rounded bg-gold/60" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="mx-auto w-full max-w-[14rem] rounded-[1.8rem] border border-white/15 bg-ink p-2.5 lg:absolute lg:-bottom-10 lg:-left-10 lg:w-36 lg:max-w-none lg:rounded-[1.6rem] lg:p-2">
              <div className="space-y-2.5 rounded-[1.4rem] bg-ink-2 p-3 lg:rounded-[1.2rem] lg:p-2.5">
                <div className="h-24 rounded-lg bg-white/[0.07] lg:h-20" />
                <div className="h-2 w-3/4 rounded bg-white/15" />
                <div className="h-2 w-1/3 rounded bg-gold/60" />
                <div className="grid grid-cols-2 gap-2"><div className="h-14 rounded-md bg-white/10" /><div className="h-14 rounded-md bg-white/10" /></div>
                <div className="h-8 rounded-full bg-gold lg:h-7" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="funcionalidades" className="mx-auto grid max-w-6xl gap-8 px-5 py-16 sm:px-6 md:gap-12 md:py-24 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="font-display text-3xl md:text-4xl">Tudo o que o corretor usa no dia a dia</h2>
          <p className="mt-4 max-w-sm text-muted">Sem planilhas soltas, sem contatos perdidos no WhatsApp e sem depender de terceiros para atualizar seu site.</p>
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {features.map((f) => (
            <li key={f.title} className="grid gap-1 py-6 sm:grid-cols-[14rem_1fr] sm:gap-8">
              <h3 className="font-display text-2xl">{f.title}</h3>
              <p className="text-muted">{f.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="como-funciona" className="zone-dark bg-ink py-16 text-paper md:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <h2 className="max-w-2xl font-display text-3xl md:text-4xl">Do cadastro ao primeiro cliente em quatro passos</h2>
          <ol className="mt-10 grid gap-8 md:mt-14 md:grid-cols-4 md:gap-10">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t border-gold/50 pt-5">
                <span className="font-display text-3xl text-gold-light">{i + 1}</span>
                <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-paper/65">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="planos" className="mx-auto max-w-6xl px-5 py-16 sm:px-6 md:py-24">
        <h2 className="mb-10 md:mb-12 text-center font-display text-3xl md:text-4xl">Planos</h2>
        <PlansSection />
      </section>

      <section id="duvidas" className="mx-auto max-w-3xl px-5 pb-16 sm:px-6 md:pb-24">
        <h2 className="mb-6 font-display text-3xl md:mb-8 md:text-4xl">Dúvidas frequentes</h2>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium">
                {f.q}
                <span className="text-gold-dark transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 max-w-2xl text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="zone-dark bg-ink py-14 text-center text-paper md:py-20">
        <div className="mx-auto max-w-2xl px-5 sm:px-6">
          <h2 className="font-display text-3xl md:text-4xl">Coloque sua presença digital no ar</h2>
          <p className="mt-4 text-paper/70">Crie sua conta e monte sua presença digital hoje mesmo.</p>
          <Link href="/cadastro" className="btn btn-gold mt-8">Criar minha conta</Link>
        </div>
      </section>
      <SiteFooter />
    </>
  );
}
