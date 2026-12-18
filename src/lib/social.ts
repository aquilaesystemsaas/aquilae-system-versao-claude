export const socialNetworks = [
  { key: "instagram", label: "Instagram", host: "instagram.com", base: "https://www.instagram.com/", placeholder: "@seunome" },
  { key: "facebook", label: "Facebook", host: "facebook.com", base: "https://www.facebook.com/", placeholder: "seunome ou link da página" },
  { key: "youtube", label: "YouTube", host: "youtube.com", base: "https://www.youtube.com/@", placeholder: "@seucanal" },
  { key: "tiktok", label: "TikTok", host: "tiktok.com", base: "https://www.tiktok.com/@", placeholder: "@seunome" },
  { key: "linkedin", label: "LinkedIn", host: "linkedin.com", base: "https://www.linkedin.com/in/", placeholder: "seunome ou link do perfil" },
] as const;
export type SocialKey = (typeof socialNetworks)[number]["key"];

/** Aceita um link completo da rede ou só o @usuário e devolve um link seguro (https) ou null. */
export function socialUrl(key: string, raw: string | null | undefined): string | null {
  const net = socialNetworks.find((n) => n.key === key);
  const v = (raw ?? "").trim();
  if (!net || !v) return null;
  if (/^https?:\/\//i.test(v)) {
    try {
      const u = new URL(v);
      const ok = u.protocol === "https:" || u.protocol === "http:";
      if (ok && (u.hostname === net.host || u.hostname.endsWith("." + net.host))) return `https://${u.hostname}${u.pathname}${u.search}`.slice(0, 300);
    } catch { /* inválido */ }
    return null;
  }
  const handle = v.replace(/^@/, "").replace(/[^\w.\-]/g, "");
  if (!handle || handle.length > 60) return null;
  return net.base + handle;
}

/** Limpa o objeto enviado pelo formulário: só redes conhecidas e links válidos. */
export function cleanSocial(input: Record<string, string> | undefined) {
  const out: Record<string, string> = {};
  for (const n of socialNetworks) {
    const url = socialUrl(n.key, input?.[n.key]);
    if (url) out[n.key] = url;
  }
  return out;
}
