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
    summary: "Seu site no ar e os primeiros clientes chegando.",
    steps: [
      "Toque no + e escolha Imóvel. Nome, valor e fotos já bastam para publicar.",
      "Abra Meu site, escolha o modelo e as cores, confira seu WhatsApp e toque em Publicar.",
      "Toque em Divulgar e mande o link para seus clientes. Quem chamar por ele aparece em Leads.",
      "Todo dia, comece pelo Início. Ele mostra o próximo compromisso, o que fazer hoje e quem espera resposta.",
    ],
    tips: ["No celular, a barra de baixo leva a Início, Leads, Agenda e Imóveis. O resto fica nas suas iniciais, no canto de cima.", "O + cria um lead, uma visita, uma tarefa, um imóvel ou um aluguel, de qualquer tela.", "A lupa encontra clientes, imóveis e negócios pelo nome ou pelo telefone."],
  },
  {
    slug: "celular-e-aparencia",
    title: "Celular e aparência",
    path: "/app",
    summary: "Instalar como aplicativo e trocar entre claro e escuro.",
    steps: [
      "Toque nas suas iniciais, no canto de cima, e depois em Instalar o app.",
      "No iPhone, abra a Aquilae no Safari, toque em Compartilhar e escolha Adicionar à Tela de Início.",
      "Para trocar entre claro e escuro, toque nas suas iniciais e escolha Claro, Escuro ou Automático.",
    ],
    tips: ["No Automático, a Aquilae acompanha o seu aparelho.", "A escolha vale para o aparelho em que você está."],
  },
  {
    slug: "leads",
    title: "Leads",
    path: "/app/leads",
    summary: "Todo mundo que se interessou, do primeiro contato até fechar.",
    steps: [
      "Quem chama pelo seu site aparece aqui sozinho. Para pôr alguém à mão, toque no + e escreva o nome e o WhatsApp.",
      "Toque no botão do WhatsApp para responder. Quando você volta, a Aquilae pergunta se o lead passou de etapa.",
      "Para mudar de etapa, toque em Mover e escolha a nova etapa. No computador, arraste o cartão.",
      "Abra o lead para anotar a conversa, definir o próximo passo e marcar a visita.",
      "Quando der certo, toque em Fechou: ele vira contato. Se não for adiante, toque em Perdeu e diga o motivo.",
    ],
    tips: ["O próximo passo aparece em vermelho quando passa da data.", "Moveu sem querer? O aviso que aparece embaixo tem o botão Desfazer."],
  },
  {
    slug: "agenda",
    title: "Agenda",
    path: "/app/agenda",
    summary: "Visitas, reuniões e tarefas, ligadas ao cliente e ao imóvel.",
    steps: [
      "Toque em Marcar, ou no +, e escolha a pessoa, o dia, a hora e o imóvel.",
      "Toque em um dia da semana para ver o que tem nele. O mês inteiro abre no botão ao lado do título.",
      "Quando a hora passa, a Aquilae pergunta como foi. Toque em Aconteceu, Não veio ou Remarcar.",
      "Em Aconteceu, anote o que ficou combinado. A anotação vai para o histórico do cliente.",
      "As tarefas ficam junto do dia. Toque no quadradinho para concluir.",
    ],
    tips: ["Toque em um compromisso para ver a rota, chamar no WhatsApp ou remarcar.", "O que está atrasado aparece também no Início."],
  },
  {
    slug: "contatos",
    title: "Contatos",
    path: "/app/contatos",
    summary: "Seus clientes, proprietários e parceiros.",
    steps: [
      "Toque em Novo ou transforme um lead em contato.",
      "Diga se é cliente, proprietário ou parceiro e use etiquetas para agrupar.",
      "Na ficha, anote ligações, mensagens e visitas. Tudo fica em Conversas.",
      "Preencha o que ele procura. A Aquilae mostra quais dos seus imóveis combinam.",
      "Marque o interesse do cliente em cada imóvel.",
    ],
    tips: ["Apagar um contato apaga também o histórico dele."],
  },
  {
    slug: "notificacoes",
    title: "Avisos",
    path: "/app/notificacoes",
    summary: "O sino e os avisos na tela do celular.",
    steps: [
      "O sino mostra quantos avisos você ainda não leu. Toque nele para ver a lista.",
      "Toque em um aviso para ir direto ao lead, à visita ou ao aluguel.",
      "Para receber na tela do celular, ligue Avisos neste aparelho e toque em Permitir.",
      "No iPhone, primeiro use Compartilhar, Adicionar à Tela de Início, e abra a Aquilae pelo ícone novo.",
      "Em Configurações, toque em O que a Aquilae avisa para escolher os assuntos.",
    ],
    tips: ["A Aquilae avisa uma hora antes de cada visita ou reunião.", "Avisos de atraso só chegam entre 8h e 21h.", "Ao sair da conta, os avisos param de chegar naquele aparelho."],
  },
  {
    slug: "imoveis",
    title: "Imóveis",
    path: "/app/imoveis",
    summary: "Cadastre, publique e organize seus anúncios.",
    steps: [
      "Toque em Novo e ponha o nome, o valor e o bairro. A Aquilae cria um rascunho e já abre as fotos.",
      "Confirme que você pode usar as imagens e envie várias de uma vez. A primeira vira a capa.",
      "Toque em uma foto para usar como capa, mudar a ordem ou remover.",
      "Toque em Publicar. O imóvel entra no seu site na hora.",
      "Para completar depois, abra o imóvel e use as abas: O básico, Detalhes, Endereço, Descrição e Fotos.",
      "A situação do imóvel (publicado, oculto, vendido) muda no botão embaixo do nome.",
    ],
    tips: ["Fotos claras e na horizontal chamam mais atenção.", "Quando você fecha uma negociação, o imóvel sai do site sozinho."],
  },
  {
    slug: "negociacoes",
    title: "Negociações",
    path: "/app/negociacoes",
    summary: "Da proposta ao fechamento, com a sua comissão.",
    steps: [
      "Toque em Nova e escolha o cliente e o imóvel. O valor vem do cadastro.",
      "Passe de etapa com um toque dentro da negociação, ou em Mover, na lista.",
      "Em Comissão, diga o percentual. A conta sai sozinha.",
      "Fechou? Toque em Fechou: o imóvel fica como vendido ou alugado e sai do site.",
      "Quando o dinheiro entrar, toque em Já recebi.",
    ],
    tips: ["Os valores do Início e dos Relatórios saem daqui."],
  },
  {
    slug: "alugueis",
    title: "Aluguéis",
    path: "/app/alugueis",
    summary: "Quem paga, quanto e quando vence.",
    steps: [
      "Toque em Novo e escolha o imóvel, o inquilino e o próximo vencimento.",
      "Quando o dinheiro entrar, toque em Recebi. A Aquilae passa sozinha para o mês seguinte.",
      "Atrasou? Toque em Lembrar: o WhatsApp abre com a mensagem pronta para você revisar e enviar.",
      "Tocou em Recebi sem querer? Use o Desfazer do aviso, ou abra o aluguel e desfaça o mês.",
      "Quando o inquilino sair, abra o aluguel e toque em Encerrar contrato.",
    ],
    tips: ["Você recebe um aviso 3 dias antes, um dia depois do vencimento e uma vez por semana enquanto estiver em aberto.", "A Aquilae não gera boleto, não calcula multa e não faz repasse ao proprietário."],
  },
  {
    slug: "avaliacoes",
    title: "Avaliações",
    path: "/app/avaliacoes",
    summary: "Proprietários que querem vender com você.",
    steps: [
      "O proprietário preenche “Quero vender meu imóvel” no seu site e o pedido aparece aqui.",
      "Toque no pedido para ver as fotos, o valor que ele imagina e o que escreveu.",
      "Toque em Chamar para falar com ele e vá trocando a situação.",
      "Captou? Toque em Cadastrar: o imóvel já começa com os dados do pedido.",
    ],
    tips: ["Suas anotações no pedido são só suas e salvam sozinhas."],
  },
  {
    slug: "meu-site",
    title: "Meu site",
    path: "/app/site",
    summary: "Deixe com a sua cara e publique.",
    steps: [
      "Em Aparência, escolha o modelo e as cores. A prévia no topo muda na hora.",
      "Em Textos, escreva a frase de destaque, seu nome, o CRECI e um pouco sobre você.",
      "Em Fotos, envie a sua. A Aquilae pode recortar o fundo.",
      "Em Contato, confira o WhatsApp e as redes sociais.",
      "Toque em Salvar e em Publicar. Depois, use Divulgar para mandar o link.",
    ],
    tips: ["O nome no endereço do site fica na aba Endereço.", "Para tirar o site do ar, use o botão da aba Endereço."],
  },
  {
    slug: "relatorios",
    title: "Relatórios",
    path: "/app/relatorios",
    summary: "Leads, visitas, negócios e comissões em números.",
    steps: [
      "Escolha o período no alto: 30 dias, 90 dias ou 1 ano.",
      "No quadro escuro ficam a comissão recebida, a que falta receber e o valor dos negócios abertos.",
      "Leads por semana mostra se o movimento está subindo ou caindo.",
      "Imóveis que mais chamam mostra quais anúncios trazem mais gente.",
    ],
    tips: ["Os números vêm do que você registra. Quanto mais em dia, mais certos eles ficam."],
  },
  {
    slug: "configuracoes",
    title: "Configurações",
    path: "/app/configuracoes",
    summary: "Seus dados, avisos, aparência e senha.",
    steps: [
      "Toque em Editar, ao lado do seu nome, para mudar telefone, WhatsApp, CRECI e cidade.",
      "Em Dados do negócio ficam o nome, o endereço e os contatos do seu negócio.",
      "Em Avisos e aparência, ligue os avisos do celular e escolha claro ou escuro.",
      "Em Entrada e senha, veja como você entra e troque a senha.",
      "Em Baixar meus dados, leve uma cópia de tudo. Logo abaixo dá para pedir a exclusão da conta.",
    ],
    tips: ["Para trocar o e-mail de acesso ou o plano, fale com o suporte."],
  },
];

export const topicBySlug = (slug: string) => helpTopics.find((t) => t.slug === slug);

/** Descobre o tópico de ajuda da tela atual. */
export function topicForPath(path: string): HelpTopic {
  const hit = helpTopics.filter((t) => t.slug !== "primeiros-passos" && t.slug !== "celular-e-aparencia" && t.path !== "/app").find((t) => path === t.path || path.startsWith(t.path + "/"));
  return hit ?? helpTopics[0];
}
