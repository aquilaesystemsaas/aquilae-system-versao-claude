/** Regras de senha da Aquilae (as mesmas configuradas no Supabase: 10+ caracteres, minúscula, maiúscula e número). */
export const PASSWORD_MIN = 10;

export const passwordChecks = [
  { key: "len", label: `Pelo menos ${PASSWORD_MIN} caracteres`, ok: (p: string) => p.length >= PASSWORD_MIN },
  { key: "lower", label: "Uma letra minúscula", ok: (p: string) => /[a-z]/.test(p) },
  { key: "upper", label: "Uma letra maiúscula", ok: (p: string) => /[A-Z]/.test(p) },
  { key: "digit", label: "Um número", ok: (p: string) => /\d/.test(p) },
] as const;

/** Mensagem do primeiro requisito que falta, ou null se a senha serve. */
export function passwordProblem(p: string): string | null {
  const miss = passwordChecks.find((c) => !c.ok(p));
  return miss ? `A senha precisa ter: ${miss.label.toLowerCase()}.` : null;
}
