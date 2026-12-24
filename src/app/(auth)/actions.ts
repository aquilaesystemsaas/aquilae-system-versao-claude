"use server";

import { headers } from "next/headers";
import { passwordProblem } from "@/lib/password";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/utils";
import { getSiteUrl } from "@/lib/site-url";
import { LEGAL_VERSION } from "@/config/company";

export type FormState = { error?: string; message?: string } | undefined;

async function siteOrigin() {
  const h = await headers();
  return h.get("origin") || getSiteUrl();
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");
  const next = safeNext(text(formData, "next"));
  if (!email || !password) return { error: "Informe seu e-mail e sua senha." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.message.toLowerCase().includes("not confirmed")) {
      return { error: "Confirme seu e-mail antes de entrar. Procure a mensagem na sua caixa de entrada." };
    }
    return { error: "E-mail ou senha incorretos." };
  }
  redirect(next);
}

export async function signUp(_: FormState, formData: FormData): Promise<FormState> {
  const fullName = text(formData, "full_name");
  const email = text(formData, "email");
  const phone = text(formData, "phone");
  const whatsapp = text(formData, "whatsapp");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const plan = text(formData, "plano");
  const period = text(formData, "periodo");

  if (fullName.length < 3) return { error: "Informe seu nome completo." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Informe um e-mail válido." };
  { const problem = passwordProblem(password); if (problem) return { error: problem }; }
  if (password !== confirm) return { error: "As senhas não conferem." };
  if (formData.get("terms") !== "on") return { error: "Aceite os termos de uso e a política de privacidade para continuar." };

  const supabase = await createClient();
  const origin = await siteOrigin();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/app`,
      data: {
        full_name: fullName,
        phone,
        whatsapp,
        terms_accepted_at: new Date().toISOString(),
        terms_version: LEGAL_VERSION,
        privacy_version: LEGAL_VERSION,
        marketing_opt_in: formData.get("marketing") === "on",
        selected_plan: plan || null,
        billing_interval: period === "anual" ? "yearly" : "monthly",
      },
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes("password")) return { error: "Essa senha não foi aceita. Use 10 ou mais caracteres, com letra minúscula, maiúscula e número, e evite senhas muito comuns." };
    return { error: "Não foi possível criar a conta agora. Tente novamente em instantes." };
  }
  if (data.session) redirect("/app");
  return { message: `Enviamos um link de confirmação para ${email}. Abra o e-mail e clique no link para ativar sua conta.` };
}

export async function acceptTerms(_: FormState, formData: FormData): Promise<FormState> {
  if (formData.get("terms") !== "on") return { error: "Aceite os termos de uso e a política de privacidade para continuar." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.from("profiles").update({
    terms_accepted_at: new Date().toISOString(),
    terms_version: LEGAL_VERSION,
    privacy_version: LEGAL_VERSION,
    marketing_opt_in: formData.get("marketing") === "on",
  }).eq("id", user.id);
  if (error) return { error: "Não foi possível salvar agora. Tente novamente em instantes." };
  redirect(safeNext(text(formData, "next")));
}

export async function requestPasswordReset(_: FormState, formData: FormData): Promise<FormState> {
  const email = text(formData, "email");
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Informe um e-mail válido." };
  const supabase = await createClient();
  const origin = await siteOrigin();
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/callback?next=/redefinir-senha` });
  // Resposta igual exista ou não a conta, para não revelar quem é cliente.
  return { message: "Se houver uma conta com esse e-mail, enviamos o link para criar uma nova senha." };
}

export async function updatePassword(_: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  { const problem = passwordProblem(password); if (problem) return { error: problem }; }
  if (password !== confirm) return { error: "As senhas não conferem." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: /password/i.test(error.message) ? "Essa senha não foi aceita. Use 10 ou mais caracteres, com letra minúscula, maiúscula e número, e evite senhas muito comuns." : "Não foi possível alterar a senha. Abra o link do e-mail novamente." };
  redirect("/app");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
