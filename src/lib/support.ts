// Número de WhatsApp do suporte da Aquilae. Defina NEXT_PUBLIC_SUPPORT_WHATSAPP na Vercel (ex.: 5511999998888).
const raw = (process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? "").replace(/\D/g, "");

export const supportDigits = raw.length === 10 || raw.length === 11 ? `55${raw}` : raw;
export const hasSupport = supportDigits.length >= 12;

export function supportLink(message: string) {
  return `https://wa.me/${supportDigits}?text=${encodeURIComponent(message)}`;
}
