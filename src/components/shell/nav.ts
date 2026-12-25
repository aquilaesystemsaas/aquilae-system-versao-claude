import { BuildingIcon, CalendarIcon, CardIcon, ChartIcon, DealIcon, FunnelIcon, GlobeIcon, HelpIcon, HomeIcon, KeyIcon, SettingsIcon, UsersIcon, ValuationIcon } from "../icons";

type Item = { href: string; label: string; Icon: typeof HomeIcon; words?: string };
export const items = {
  home: { href: "/app", label: "Início", Icon: HomeIcon },
  agenda: { href: "/app/agenda", label: "Agenda", Icon: CalendarIcon, words: "visitas tarefas compromissos" },
  leads: { href: "/app/leads", label: "Leads", Icon: FunnelIcon, words: "interessados funil" },
  properties: { href: "/app/imoveis", label: "Imóveis", Icon: BuildingIcon, words: "casas apartamentos anúncios" },
  contacts: { href: "/app/contatos", label: "Contatos", Icon: UsersIcon, words: "clientes proprietários" },
  deals: { href: "/app/negociacoes", label: "Negociações", Icon: DealIcon, words: "propostas comissão vendas" },
  rentals: { href: "/app/alugueis", label: "Aluguéis", Icon: KeyIcon, words: "inquilinos vencimento" },
  valuations: { href: "/app/avaliacoes", label: "Avaliações", Icon: ValuationIcon, words: "quero vender captação" },
  site: { href: "/app/site", label: "Meu site", Icon: GlobeIcon, words: "página cores layout" },
  reports: { href: "/app/relatorios", label: "Relatórios", Icon: ChartIcon, words: "números resultados" },
  settings: { href: "/app/configuracoes", label: "Configurações", Icon: SettingsIcon, words: "conta senha dados avisos" },
  help: { href: "/app/ajuda", label: "Ajuda", Icon: HelpIcon, words: "suporte dúvidas" },
} satisfies Record<string, Item>;
export type NavKey = keyof typeof items;
export const SoonIcon = CardIcon;

/** computador: menu lateral em grupos */
export const groups: { title?: string; keys: NavKey[] }[] = [
  { keys: ["home", "agenda", "leads"] },
  { title: "Carteira", keys: ["properties", "contacts", "deals", "rentals", "valuations"] },
  { title: "Divulgação", keys: ["site", "reports"] },
  { title: "Conta", keys: ["settings", "help"] },
];
/** celular: o que não está na barra de baixo fica no menu das iniciais */
export const menuKeys: NavKey[] = ["contacts", "deals", "rentals", "valuations", "reports", "settings", "help"];
export const isActive = (path: string, href: string) => (href === "/app" ? path === "/app" : path === href || path.startsWith(href + "/"));
export type Counts = Partial<Record<NavKey, number>>;
