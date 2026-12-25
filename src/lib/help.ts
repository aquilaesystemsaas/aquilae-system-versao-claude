export type HelpTopic = {
  slug: string;
  title: string;
  path: string; // tela do painel a que o tópico se refere
  summary: string;
  steps: string[];
  tips: string[];
};

export const helpTopics: HelpTopic[] = [
  {
    slug: "primeiros-passos",
    title: "Primeiros passos",
    path: "/app",
    summary: "Por onde começar para ter o site no ar e os primeiros clientes chegando.",
    steps: [
      "Em Imóveis, cadastre pelo menos um imóvel com fotos e publique.",
      "Em Meu site, escolha o layout, as cores, preencha seus dados e seu WhatsApp, e publique o site.",
      "Divulgue o endereço do seu site. Quem chamar por ele cai em Leads.",
      "Todo dia, comece pelo Início: lá aparecem leads novos, visitas e tarefas do dia.",
    ],
    tips: ["O bloco “Para fazer” do Início mostra o que está atrasado ou marcado para hoje.", "Você pode instalar a Aquilae no celular pelo botão “Instalar o app”."],
  },
  {
    slug: "imoveis",
    title: "Imóveis",
    path: "/app/imoveis",
    summary: "Cadastre e organize os imóveis que aparecem no seu site.",
    steps: [
      "Toque em “Novo imóvel” e preencha as cinco etapas: Básico, Detalhes, Localização, Descrição e Fotos.",
      "Envie as fotos (a primeira é a capa) e, se quiser, um vídeo.",
      "Defina o status: publicado aparece no site; oculto fica só para você.",
      "Para mudar qualquer dado depois, abra o imóvel na lista e edite.",
    ],
    tips: ["Fotos boas vendem mais: prefira imagens claras e na horizontal.", "Ao fechar uma negociação, o imóvel sai da vitrine automaticamente."],
  },
  {
    slug: "leads",
    title: "Leads",
    path: "/app/leads",
    summary: "O funil com todo mundo que entrou em contato com você.",
    steps: [
      "Cada contato que chega pelo seu site aparece como um cartão na primeira coluna.",
      "Arraste o cartão para a etapa certa, ou use o seletor dentro do cartão (melhor no celular).",
      "Toque em “WhatsApp” no cartão para responder na hora.",
      "Abra o lead para registrar anotações, definir o próximo passo e agendar visita ou tarefa.",
      "Se o lead não for adiante, mova para “Perdido” e informe o motivo.",
      "Quando virar cliente de verdade, converta em contato.",
    ],
    tips: ["Um próximo passo com data aparece em vermelho quando atrasa.", "Você também pode cadastrar um lead à mão, em “Novo lead”."],
  },
  {
    slug: "contatos",
    title: "Contatos",
    path: "/app/contatos",
    summary: "Sua carteira de clientes, proprietários e parceiros.",
    steps: [
      "Use “Novo contato” ou converta um lead em contato.",
      "Classifique como cliente, proprietário, parceiro ou outro, e use etiquetas para organizar.",
      "No contato, registre ligações, mensagens e visitas: tudo fica no histórico.",
      "Em “O que ele procura”, informe o perfil de busca. A Aquilae mostra seus imóveis publicados que combinam.",
      "Marque o nível de interesse do cliente em cada imóvel sugerido.",
    ],
    tips: ["Use a busca e os filtros para achar alguém rápido.", "Apagar um contato apaga também o histórico dele."],
  },
  {
    slug: "negociacoes",
    title: "Negociações",
    path: "/app/negociacoes",
    summary: "Acompanhe cada proposta até o fechamento e controle sua comissão.",
    steps: [
      "Crie uma negociação ligando um contato a um imóvel, informando venda ou aluguel e o valor.",
      "Mova a negociação pelas etapas até “Concluído” ou “Perdido”.",
      "Informe a comissão (percentual ou valor), o status e a data prevista de recebimento.",
      "Ao concluir, o imóvel é marcado como vendido ou alugado e sai do seu site.",
    ],
    tips: ["O histórico da negociação fica no contato.", "Os números do Início são calculados a partir do que você registra aqui."],
  },
  {
    slug: "alugueis",
    title: "Aluguéis",
    path: "/app/alugueis",
    summary: "Controle quem paga, quanto e quando vence.",
    steps: [
      "Toque em “Novo aluguel” e informe o imóvel, o inquilino, o valor e o próximo vencimento.",
      "Quando receber, toque em “Marcar como pago”. A Aquilae passa sozinha para o mês seguinte.",
      "Se vencer, toque em “Enviar lembrete”: o WhatsApp abre com a mensagem pronta para você revisar e enviar.",
      "Se marcar errado, abra o aluguel e toque em “Desfazer” no mês certo.",
      "Quando o inquilino sair, abra “Editar contrato” e toque em “Encerrar contrato”.",
    ],
    tips: ["Você recebe um aviso 3 dias antes, um dia depois do vencimento e uma vez por semana enquanto estiver em aberto.", "A Aquilae não gera boleto, não calcula multa e não faz repasse ao proprietário."],
  },
  {
    slug: "agenda",
    title: "Agenda",
    path: "/app/agenda",
    summary: "Visitas, reuniões e tarefas, ligadas ao cliente e ao imóvel.",
    steps: [
      "Agende uma visita ou reunião informando data, horário e local, a partir da tela de um lead.",
      "Crie tarefas com prazo, como “enviar fotos” ou “ligar de volta”.",
      "Na Agenda, veja o dia a dia e marque como realizado, não compareceu ou cancelado.",
      "Marque as tarefas como feitas ao concluir.",
    ],
    tips: ["Os compromissos de hoje e as tarefas atrasadas aparecem no Início."],
  },
  {
    slug: "avaliacoes",
    title: "Avaliação de imóvel",
    path: "/app/avaliacoes",
    summary: "Pedidos de proprietários que querem vender ou avaliar um imóvel.",
    steps: [
      "O proprietário preenche a página “Quero vender meu imóvel” do seu site.",
      "O pedido aparece aqui, com os dados do imóvel e as fotos que ele enviou.",
      "Entre em contato com ele e acompanhe o andamento do pedido.",
    ],
    tips: ["Um proprietário captado é um contato do tipo “proprietário”."],
  },
  {
    slug: "relatorios",
    title: "Relatórios",
    path: "/app/relatorios",
    summary: "Os números do seu trabalho: leads, visitas, negócios fechados e comissões.",
    steps: [
      "Escolha o período no alto da tela: 30 dias, 90 dias ou 1 ano.",
      "Nos quadros do topo, veja quantos leads chegaram, quantos viraram clientes, visitas feitas, negócios fechados e comissões recebidas.",
      "Em “De onde vêm os leads”, descubra de qual origem eles chegam.",
      "Em “Imóveis que mais geram contato”, veja quais imóveis atraem mais gente.",
    ],
    tips: ["Os números vêm do que você registra no sistema. Quanto mais você atualiza leads, agenda e negociações, mais certos eles ficam."],
  },
  {
    slug: "notificacoes",
    title: "Notificações",
    path: "/app/notificacoes",
    summary: "O sino e os avisos na tela do celular.",
    steps: [
      "O sino no topo mostra quantos avisos você ainda não leu. Toque nele para ver a lista.",
      "Toque em um aviso para ir direto ao lead, à agenda ou ao pedido de avaliação.",
      "Para receber na tela do celular, toque em “Ligar avisos” e depois em “Permitir”.",
      "No iPhone, primeiro use Compartilhar > Adicionar à Tela de Início e abra a Aquilae pelo ícone novo.",
      "Em Configurações, na parte “Notificações”, escolha quais avisos quer receber no app e no celular.",
    ],
    tips: ["A Aquilae avisa uma hora antes de uma visita ou reunião.", "Avisos de atraso só chegam entre 8h e 21h.", "Ao sair da conta, os avisos param de chegar naquele aparelho."],
  },
  {
    slug: "configuracoes",
    title: "Configurações",
    path: "/app/configuracoes",
    summary: "Seus dados, sua senha e a cópia dos seus dados.",
    steps: [
      "Em “Dados pessoais”, atualize seu nome, telefone, WhatsApp, CRECI e cidade.",
      "Em “Dados do negócio”, ajuste o nome do negócio e os contatos dele (só o responsável pela conta altera).",
      "Em “Senha”, informe a senha atual e escolha uma nova.",
      "Em “Seus dados (LGPD)”, baixe uma cópia dos seus dados ou peça correção ou exclusão da conta.",
    ],
    tips: ["Para trocar o e-mail de acesso ou o plano, fale com o suporte."],
  },
  {
    slug: "meu-site",
    title: "Meu site",
    path: "/app/site",
    summary: "Deixe o seu site com a sua cara e publique.",
    steps: [
      "Escolha o endereço do site (o nome que vem depois do endereço da Aquilae).",
      "Preencha identificação e contato: nome, CRECI, telefone e WhatsApp.",
      "Escolha o layout da página inicial e as cores.",
      "Envie a sua foto. A Aquilae pode recortar o fundo para você.",
      "Marque como publicado para o site ficar visível para todos.",
    ],
    tips: ["Veja o resultado no computador e no celular antes de divulgar.", "Fotos com boa resolução deixam o site mais bonito."],
  },
  {
    slug: "celular-e-aparencia",
    title: "Celular e aparência",
    path: "/app",
    summary: "Use a Aquilae como app e escolha o modo claro ou escuro.",
    steps: [
      "Para instalar no celular, toque em “Instalar o app”. No iPhone, use Compartilhar > Adicionar à Tela de Início.",
      "Para trocar o modo claro ou escuro, use o botão “Aparência”.",
    ],
    tips: ["A escolha de aparência fica salva no aparelho."],
  },
];

export const topicBySlug = (slug: string) => helpTopics.find((t) => t.slug === slug);

/** Descobre o tópico de ajuda da tela atual. */
export function topicForPath(path: string): HelpTopic {
  const hit = helpTopics.filter((t) => t.slug !== "primeiros-passos" && t.slug !== "celular-e-aparencia" && t.path !== "/app").find((t) => path === t.path || path.startsWith(t.path + "/"));
  return hit ?? helpTopics[0];
}
