"use server";

import { headers } from "next/headers";
import { createPublicClient } from "@/lib/supabase/public";
import { getPublicSite } from "@/lib/site";
import { LEGAL_VERSION } from "@/config/company";

type State = { error?: string; message?: string } | undefined;
const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);

async function turnstileOk(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // sem chave configurada: só isca + tempo mínimo
  if (!token) return false;
  try {
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim();
    const body = new URLSearchParams({ secret, response: token, ...(ip ? { remoteip: ip } : {}) });
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    return Boolean((await r.json()).success);
  } catch { return false; }
}

export async function submitLead(_: State, formData: FormData): Promise<State> {
  // anti-robô: campo isca e tempo mínimo de preenchimento
  if (clean(formData.get("website"), 50)) return { message: "Mensagem enviada. Em breve entraremos em contato." };
  const started = Number(formData.get("started"));
  if (!Number.isFinite(started) || Date.now() - started < 2500) return { error: "Aguarde alguns segundos e tente de novo." };

  const site = await getPublicSite(clean(formData.get("slug"), 80));
  if (!site) return { error: "Site indisponível." };

  const name = clean(formData.get("name"), 120);
  const phone = clean(formData.get("phone"), 40);
  const email = clean(formData.get("email"), 254);
  const message = clean(formData.get("message"), 1000);
  const propertyId = clean(formData.get("property_id"), 40);

  if (name.length < 2) return { error: "Informe seu nome." };
  if (!phone && !email) return { error: "Informe um WhatsApp/telefone ou um e-mail para retorno." };
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return { error: "E-mail inválido." };
  if (phone && phone.replace(/\D/g, "").length < 10) return { error: "Telefone inválido. Use DDD + número." };
  if (formData.get("consent") !== "on") return { error: "Marque a caixa de concordância para enviar." };
  if (!(await turnstileOk(clean(formData.get("cf-turnstile-response"), 4000)))) return { error: "Não foi possível validar que você é uma pessoa. Tente novamente." };

  const { error } = await createPublicClient().from("leads").insert({
    organization_id: site.organization_id,
    name,
    phone: phone || null,
    whatsapp: phone || null,
    email: email || null,
    message: message || null,
    property_id: /^[0-9a-f-]{36}$/i.test(propertyId) ? propertyId : null,
    source_key: "site",
    origin_page: clean(formData.get("origin"), 200) || null,
    status: "new",
    consent_accepted: true,
    consent_at: new Date().toISOString(),
    consent_version: LEGAL_VERSION,
  });
  if (error) return { error: "Não foi possível enviar agora. Tente novamente ou use o WhatsApp." };
  return { message: "Mensagem enviada! O corretor entrará em contato em breve." };
}
