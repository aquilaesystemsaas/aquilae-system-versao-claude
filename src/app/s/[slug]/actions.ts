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

const TYPES = ["house", "apartment", "land", "commercial_room", "warehouse", "farm", "penthouse", "studio", "townhouse", "store", "other"];

export async function submitValuation(_: State, formData: FormData): Promise<State> {
  if (clean(formData.get("website"), 50)) return { message: "Pedido enviado. Em breve entraremos em contato." };
  const started = Number(formData.get("started"));
  if (!Number.isFinite(started) || Date.now() - started < 2500) return { error: "Aguarde alguns segundos e tente de novo." };
  const site = await getPublicSite(clean(formData.get("slug"), 80));
  if (!site) return { error: "Site indisponível." };

  const name = clean(formData.get("name"), 120);
  const phone = clean(formData.get("phone"), 40);
  const type = clean(formData.get("property_type"), 30);
  const state = clean(formData.get("state"), 2).toUpperCase();
  const priceRaw = clean(formData.get("desired_price"), 30).replace(/[^\d,.]/g, "");
  const price = priceRaw ? Number(priceRaw.includes(",") ? priceRaw.replace(/\./g, "").replace(",", ".") : priceRaw) : null;
  if (name.length < 2) return { error: "Informe seu nome." };
  if (phone.replace(/\D/g, "").length < 10) return { error: "Informe um WhatsApp válido, com DDD." };
  if (type && !TYPES.includes(type)) return { error: "Tipo de imóvel inválido." };
  if (state && !/^[A-Z]{2}$/.test(state)) return { error: "UF inválida. Use 2 letras, por exemplo SP." };
  if (price !== null && (!Number.isFinite(price) || price < 0 || price > 1e11)) return { error: "Valor inválido." };
  if (formData.get("consent") !== "on") return { error: "Marque a caixa de concordância para enviar." };
  if (!(await turnstileOk(clean(formData.get("cf-turnstile-response"), 4000)))) return { error: "Não foi possível validar que você é uma pessoa. Tente novamente." };

  // fotos já enviadas pelo navegador: só aceita caminhos desta conta e deste pedido
  const id = clean(formData.get("submission_id"), 40);
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { error: "Não foi possível enviar. Atualize a página e tente de novo." };
  let photos: string[] = [];
  const rawPhotos = clean(formData.get("photos"), 2000);
  if (rawPhotos) {
    try {
      const arr = JSON.parse(rawPhotos);
      photos = Array.isArray(arr) ? arr.filter((x): x is string => typeof x === "string").slice(0, 8) : [];
    } catch { photos = []; }
    const prefix = `${site.organization_id}/${id}/`;
    photos = photos.filter((p) => p.startsWith(prefix) && /^[0-9]{1,2}\.webp$/.test(p.slice(prefix.length)));
  }

  const { error } = await createPublicClient().from("property_submissions").insert({
    id,
    organization_id: site.organization_id,
    name,
    phone,
    whatsapp: phone,
    property_type: type || null,
    neighborhood: clean(formData.get("neighborhood"), 120) || null,
    city: clean(formData.get("city"), 120) || null,
    state: state || null,
    desired_price: price,
    description: clean(formData.get("description"), 2000) || null,
    photo_paths: photos,
    consent_accepted: true,
    consent_at: new Date().toISOString(),
    consent_version: LEGAL_VERSION,
    status: "new",
  });
  if (error) return { error: "Não foi possível enviar agora. Tente novamente ou use o WhatsApp." };
  return { message: "Recebi seu pedido! Vou analisar e entro em contato pelo WhatsApp em breve." };
}
