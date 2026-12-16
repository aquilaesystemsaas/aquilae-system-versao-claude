"use server";

import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/app/(auth)/actions";

const kinds = ["access", "correction", "deletion", "portability", "revoke_consent", "info", "other"];

export async function submitPrivacyRequest(_: FormState, formData: FormData): Promise<FormState> {
  if (String(formData.get("website") ?? "")) return { message: "Solicitação recebida." }; // isca anti-robô
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const kind = String(formData.get("kind") ?? "");
  const message = String(formData.get("message") ?? "").trim();

  if (name.length < 2) return { error: "Informe seu nome." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Informe um e-mail válido." };
  if (!kinds.includes(kind)) return { error: "Escolha o tipo de solicitação." };

  const supabase = await createClient();
  const { error } = await supabase.from("privacy_requests").insert({ name, email, kind, message: message || null });
  if (error) return { error: "Não foi possível enviar agora. Tente novamente em instantes." };
  return { message: "Solicitação recebida. Responderemos no e-mail informado em até 15 dias." };
}
