/**
 * Dados da empresa exibidos no rodapé e nos textos legais.
 * Preencha pelas variáveis de ambiente da Vercel (NEXT_PUBLIC_COMPANY_*) quando a empresa estiver constituída.
 * Enquanto não estiverem preenchidas, o site mostra "a definir" nos textos legais e omite o bloco do rodapé.
 */
const env = (v: string | undefined, fallback = "") => (v && v.trim() ? v.trim() : fallback);

export const company = {
  tradeName: "Aquilae System",
  legalName: env(process.env.NEXT_PUBLIC_COMPANY_LEGAL_NAME),
  cnpj: env(process.env.NEXT_PUBLIC_COMPANY_CNPJ),
  address: env(process.env.NEXT_PUBLIC_COMPANY_ADDRESS),
  email: env(process.env.NEXT_PUBLIC_COMPANY_EMAIL),
  privacyEmail: env(process.env.NEXT_PUBLIC_COMPANY_PRIVACY_EMAIL, env(process.env.NEXT_PUBLIC_COMPANY_EMAIL)),
  dpoName: env(process.env.NEXT_PUBLIC_COMPANY_DPO_NAME),
  forum: env(process.env.NEXT_PUBLIC_COMPANY_FORUM_CITY),
};

export const TBD = "a definir";
export const val = (v: string) => v || TBD;

/** Versão dos textos legais. Altere a data sempre que um documento mudar de forma relevante. */
export const LEGAL_VERSION = "2026-12-24";
export const LEGAL_DATE_LABEL = "24 de dezembro de 2026";
