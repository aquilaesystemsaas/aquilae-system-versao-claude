import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { GlobeIcon, BuildingIcon, FunnelIcon, UsersIcon, CalendarIcon, DealIcon, KeyIcon, SmartphoneIcon } from "@/components/icons";
import { ScrollReveal } from "@/components/scroll-reveal";
import { AutoScroll } from "@/components/auto-scroll";
import { PlansSection } from "@/components/plans-section";
import { VslPlayer } from "@/components/vsl-player";
import { BrandBackdrop } from "@/components/brand-backdrop";

const features = [
  { Icon: GlobeIcon, n: "01", title: "Site próprio, com a sua cara", text: "Cinco layouts, suas cores e a sua foto com fundo recortado. Seus imóveis aparecem sozinhos, com busca, galeria, mapa e botão de WhatsApp." },
  { Icon: BuildingIcon, n: "02", title: "Imóveis em poucos passos", text: "Cadastre fotos, vídeo, preço e localização pelo celular ou pelo computador. Publique ou oculte com um toque." },
  { Icon: FunnelIcon, n: "03", title: "Funil de leads", text: "Quem chama pelo site cai no seu funil. Arraste de etapa em etapa e responda pelo WhatsApp direto do cartão." },
  { Icon: UsersIcon, n: "04", title: "Contatos que você entende", text: "Histórico de cada conversa e o que o cliente procura. A Aquilae mostra os seus imóveis que combinam com ele." },
  { Icon: CalendarIcon, n: "05", title: "Agenda e tarefas", text: "Visitas, retornos e lembretes ligados ao cliente e ao imóvel certos. O que está atrasado aparece no seu painel." },
  { Icon: DealIcon, n: "06", title: "Negociações e comissão", text: "Acompanhe cada proposta até o fechamento e registre a sua comissão. Ao fechar, o imóvel sai da vitrine." },
  { Icon: KeyIcon, n: "07", title: "Capte proprietários", text: "Seu site tem a página “Quero vender meu imóvel” e o pedido de avaliação. O proprietário cai no seu painel." },
  { Icon: SmartphoneIcon, n: "08", title: "No bolso, como um app", text: "Instale no celular e use entre uma visita e outra. O painel foi desenhado para a tela pequena." },
];

const alone = [
  { title: "Sem equipe para configurar", text: "Você monta tudo sozinho, sem programador e sem designer. O que importa já vem pronto." },
  { title: "Uma carteira só sua", text: "Seus contatos e imóveis ficam isolados na sua conta. Ninguém mais enxerga o que é seu." },
  { title: "Do celular ao fechamento", text: "Lead, visita, proposta e comissão no mesmo lugar, sem planilha e sem perder contato no meio da conversa." },
];

const steps = [
  { title: "Crie sua conta", text: "Escolha um plano, confirme o e-mail e entre no painel." },
  { title: "Cadastre seus imóveis", text: "Envie as fotos e preencha os dados. O site se atualiza sozinho." },
  { title: "Deixe o site com a sua cara", text: "Escolha layout, cores e foto. O endereço é seu." },
  { title: "Atenda e acompanhe", text: "Os contatos chegam ao funil e você responde pelo WhatsApp." },
];

const faqs = [
  { q: "A Aquilae é só para corretor autônomo?", a: "Ela foi pensada para quem trabalha sozinho. Uma imobiliária pequena também pode usar, mas o foco do produto é o corretor autônomo." },
  { q: "Preciso saber programar?", a: "Não. O site e o painel foram feitos para quem não tem conhecimento técnico." },
  { q: "Funciona no celular?", a: "Sim. O painel se adapta à tela pequena e pode ser instalado no celular como um aplicativo." },
  { q: "Posso usar meu próprio domínio?", a: "Sim, nos planos que incluem domínio próprio. Você também recebe um endereço da Aquilae." },
  { q: "Meus clientes ficam separados dos de outros corretores?", a: "Sim. Cada conta tem seu espaço isolado, e ninguém acessa os dados de outro corretor." },
  { q: "Posso cancelar quando quiser?", a: "Pode. Você gerencia a assinatura direto no painel." },
];

function Check() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <>
      <div className="home-m hidden" aria-hidden="true" />
      <ScrollReveal />
      <AutoScroll />
      <div className="relative isolate overflow-hidden bg-band">
      <BrandBackdrop wide />
      <section id="conteudo" className="relative text-tx">
        <SiteHeader />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-28 sm:px-6 md:pt-40 md:pb-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-32">
          <div className="hero-rise">
            <p className="eyebrow">Para o corretor autônomo</p>
            <h1 className="mt-3 font-display text-[2.1rem] leading-[1.1] sm:text-5xl md:text-[3.75rem]">
              O escritório inteiro de quem <span className="text-accent">trabalha sozinho.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-tx2 md:mt-6 md:text-lg">
              Um site bonito para o seu cliente e um painel simples para você: imóveis, leads, visitas e negociações no mesmo lugar, do celular ao fechamento.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap md:mt-10 md:gap-4">
              <Link href="/cadastro" className="btn btn-gold">Criar minha conta</Link>
              <Link href="/#funcionalidades" className="btn btn-ghost-dark">Ver o que tem dentro</Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-tx2">
              {["Sem programador", "Funciona no celular", "Seus dados só seus"].map((t) => (
                <li key={t} className="flex items-center gap-2"><span className="text-accent"><Check /></span>{t}</li>
              ))}
            </ul>
          </div>

          {/* Composição: o site que o cliente vê + o aviso que o corretor recebe */}
          <div className="hero-rise relative mx-auto w-full max-w-sm lg:max-w-none" style={{ animationDelay: "0.15s" }} aria-hidden="true">
            <div className="mx-auto w-[15rem] rounded-[2rem] border border-hair bg-band p-2.5 sm:w-[17rem] lg:ml-auto">
              <div className="overflow-hidden rounded-[1.5rem]" style={{ background: "var(--c-bg)" }}>
                <div className="flex items-center justify-between px-4 pb-2 pt-4">
                  <span className="font-display text-sm">Marina Duarte</span>
                  <span className="text-[10px] uppercase tracking-widest" style={{ opacity: 0.5 }}>Corretora</span>
                </div>
                <div className="mx-3 rounded-xl px-4 py-5" style={{ background: "var(--c-alt2)" }}>
                  <p className="font-display text-lg leading-tight">Encontre o lugar <span className="text-accent">certo para você.</span></p>
                  <div className="mt-4 rounded-full bg-card px-3 py-2 text-[11px] text-tx2">Bairro, cidade ou código</div>
                </div>
                <div className="grid grid-cols-2 gap-2.5 p-3">
                  {[["Apto. nos Jardins", "R$ 890 mil"], ["Casa com quintal", "R$ 1,2 mi"]].map(([t, p]) => (
                    <div key={t} className="rounded-lg p-2" style={{ background: "var(--c-card)", border: "1px solid var(--c-line)" }}>
                      <div className="h-14 rounded-md" style={{ background: "var(--c-alt2)" }} />
                      <p className="mt-2 text-[11px] font-medium leading-tight">{t}</p>
                      <p className="mt-0.5 text-[11px] font-semibold" style={{ color: "var(--c-gold-text)" }}>{p}</p>
                    </div>
                  ))}
                </div>
                <div className="px-3 pb-4"><div className="rounded-full py-2 text-center text-[11px] font-semibold" style={{ background: "#CFB677", color: "#0b1118" }}>Falar no WhatsApp</div></div>
              </div>
            </div>

            <div className="mx-auto mt-4 hidden w-full max-w-[17rem] rounded-2xl sm:block border border-hair bg-card p-4 sm:max-w-xs lg:ml-auto lg:mr-0 lg:-translate-x-12 lg:w-64">
              <div className="flex items-center justify-between text-[11px] text-tx2">
                <span className="uppercase tracking-widest">Novo lead</span><span>agora</span>
              </div>
              <p className="mt-2 font-medium">Carlos Souza</p>
              <p className="text-sm text-tx2">Quer visitar o apto. nos Jardins</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="rounded-full bg-gold/20 px-2.5 py-1 text-[11px] font-medium text-accent">Primeiro contato</span>
                <span className="text-xs font-semibold text-accent underline underline-offset-4">Responder</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="video" className="relative px-5 pb-16 text-tx sm:px-6 md:pb-24" aria-labelledby="video-titulo">
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <p className="eyebrow">Veja funcionando</p>
            <h2 id="video-titulo" className="mt-3 font-display text-2xl leading-tight sm:text-3xl md:text-4xl">
              A Aquilae em <span className="text-accent">menos de 2 minutos.</span>
            </h2>
          </div>
          <div className="mt-8 md:mt-10"><VslPlayer /></div>
          <div className="mt-8 flex justify-center"><Link href="/cadastro" className="btn btn-gold">Criar minha conta</Link></div>
        </div>
      </section>

      </div>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-6 md:py-24">
        <div className="max-w-2xl">
          <p className="eyebrow">Dois lados, um só produto</p>
          <h2 className="mt-3 font-display text-3xl md:text-4xl">Bonito para o seu cliente. Prático para você.</h2>
        </div>
        <div data-autoscroll className="snap-row mt-8 md:mt-10 md:grid md:grid-cols-2 md:gap-5">
          <div data-reveal className="lift card-gold m-wide rounded-2xl border border-line bg-white p-7 md:p-9">
            <p className="eyebrow">Para o seu cliente</p>
            <h3 className="mt-3 font-display text-2xl md:text-3xl">Um site que passa confiança</h3>
            <ul className="mt-5 space-y-3 text-muted">
              {["Busca por bairro, tipo e preço", "Galeria, vídeo e mapa em cada imóvel", "WhatsApp a um toque, em qualquer página", "Rápido e bonito no celular"].map((t) => (
                <li key={t} className="flex gap-3"><span className="mt-1 text-gold-dark"><Check /></span>{t}</li>
              ))}
            </ul>
          </div>
          <div data-reveal className="lift card-gold m-wide rounded-2xl border border-line bg-white p-7 md:p-9">
            <p className="eyebrow">Para você</p>
            <h3 className="mt-3 font-display text-2xl md:text-3xl">Um painel que organiza o seu dia</h3>
            <ul className="mt-5 space-y-3 text-muted">
              {["Cada lead no funil, sem perder nenhum", "O que fazer hoje, logo na primeira tela", "Visitas e retornos na agenda", "Negociações e comissão sob controle"].map((t) => (
                <li key={t} className="flex gap-3"><span className="mt-1 text-gold-dark"><Check /></span>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="funcionalidades" className="border-t border-line bg-slate-50 py-12 md:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="max-w-2xl">
            <p className="eyebrow">Funcionalidades</p>
            <h2 className="mt-3 font-display text-3xl md:text-4xl">Tudo o que o corretor usa no dia a dia</h2>
            <p className="mt-4 text-muted">Sem planilhas soltas, sem contatos perdidos no WhatsApp e sem depender de terceiros para atualizar o seu site.</p>
          </div>
          <ul data-autoscroll className="snap-row mt-8 md:mt-10 md:grid md:grid-cols-2 md:gap-x-16 md:border-t md:border-line">
            {features.map((f) => (
              <li key={f.title} data-reveal className="m-card md:border-b md:border-line md:py-6">
                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-gold/40 bg-gold/15 text-gold-dark"><f.Icon size={21} /></span>
                <h3 className="font-display text-xl md:text-2xl">{f.title}</h3>
                <p className="mt-2 text-sm text-muted md:text-base">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="como-funciona" className="relative isolate overflow-hidden bg-band py-12 text-tx md:py-24">
        <BrandBackdrop mark="bottom" corners="top" />
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <p className="eyebrow">Feito para quem faz tudo sozinho</p>
              <h2 className="mt-3 font-display text-3xl md:text-4xl">Você é o corretor, o atendimento e o marketing. A Aquilae cuida do resto.</h2>
            </div>
            <ul data-autoscroll className="snap-row md:block md:space-y-6">
              {alone.map((a) => (
                <li key={a.title} data-reveal className="m-card md:border-t md:border-hair md:pt-5">
                  <h3 className="text-lg font-semibold">{a.title}</h3>
                  <p className="mt-1.5 text-tx2">{a.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <h3 className="mt-10 font-display text-2xl md:mt-20 md:text-3xl">Do cadastro ao primeiro cliente</h3>
          <ol className="mt-6 grid grid-cols-2 gap-x-5 gap-y-6 md:mt-8 md:grid-cols-4 md:gap-10">
            {steps.map((s, i) => (
              <li key={s.title} data-reveal className="border-t border-gold/50 pt-3 md:pt-5">
                <span className="font-display text-2xl text-accent md:text-3xl">{i + 1}</span>
                <h4 className="mt-1.5 text-base font-semibold md:mt-3 md:text-lg">{s.title}</h4>
                <p className="mt-1 text-[13px] leading-snug text-tx2 md:mt-2 md:text-sm md:leading-relaxed">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="planos" className="mx-auto max-w-6xl px-5 py-12 sm:px-6 md:py-24">
        <h2 className="mb-6 text-center font-display text-3xl md:mb-12 md:text-4xl">Planos</h2>
        <PlansSection />
      </section>

      <section id="duvidas" className="mx-auto max-w-3xl px-5 pb-12 sm:px-6 md:pb-24">
        <h2 className="mb-5 font-display text-3xl md:mb-8 md:text-4xl">Dúvidas frequentes</h2>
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

      <section className="relative isolate overflow-hidden bg-band py-16 text-center text-tx md:py-28">
        <BrandBackdrop mark="center" />
        <div className="mx-auto max-w-2xl px-5 sm:px-6">
          <h2 className="font-display text-3xl md:text-5xl">Seu escritório digital, pronto para atender.</h2>
          <p className="mt-4 text-tx2">Crie sua conta e coloque seu site no ar.</p>
          <Link href="/cadastro" className="btn btn-gold mt-8">Criar minha conta</Link>
        </div>
      </section>
      <SiteFooter />
    </>
  );
}
