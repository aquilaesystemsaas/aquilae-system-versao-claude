/** Valor em reais enquanto digita: 1950000 vira 1.950.000; vírgula abre os centavos. */
export function money(v: string): string {
  const s = v.replace(/[^\d,]/g, ""), i = s.indexOf(",");
  const int = (i < 0 ? s : s.slice(0, i)).replace(/^0+(?=\d)/, "").slice(0, 12), dec = i < 0 ? "" : `,${s.slice(i + 1).replace(/,/g, "").slice(0, 2)}`;
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + dec;
}
/** Número vindo do banco ("2800000.50") para o campo de valor. */
export const moneyFrom = (v: unknown): string => { if (v === null || v === undefined || v === "") return ""; const n = Number(v); if (!Number.isFinite(n) || n === 0) return ""; return money(Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ",")); };
