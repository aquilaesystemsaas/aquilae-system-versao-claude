"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { passwordProblem } from "@/lib/password";
import type { FormState } from "@/app/(auth)/actions";

const t = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);
const orNull = (v: string) => (v === "" ? null : v);

export async function saveProfile(_: FormState, fd: FormData): Promise<FormState> {
  const ws = await getWorkspace();
  const full_name = t(fd.get("full_name"), 120);
  if (full_name.length < 2) return { error: "Informe seu nome." };
  const state = t(fd.get("state"), 2).toUpperCase();
  if (state && !/^[A-Z]{2}$/.test(state)) return { error: "Use a sigla do estado com 2 letras, como SP." };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({
    full_name, phone: orNull(t(fd.get("phone"), 30)), whatsapp: orNull(t(fd.get("whatsapp"), 30)),
    creci: orNull(t(fd.get("creci"), 30)), city: orNull(t(fd.get("city"), 80)), state: orNull(state),
  }).eq("id", ws.userId);
  if (error) return { error: "Não foi possível salvar. Tente novamente." };
  revalidatePath("/app", "layout");
  return { message: "Dados pessoais salvos." };
}

export async function saveBusiness(_: FormState, fd: FormData): Promise<FormState> {
  const ws = await getWorkspace();
  if (!["owner", "admin"].includes(ws.role)) return { error: "Só o responsável pela conta pode alterar estes dados." };
  const name = t(fd.get("name"), 120);
  if (name.length < 2) return { error: "Informe o nome do seu negócio." };
  const email = t(fd.get("email"), 254);
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return { error: "E-mail do negócio inválido." };
  const creci_state = t(fd.get("creci_state"), 2).toUpperCase();
  if (creci_state && !/^[A-Z]{2}$/.test(creci_state)) return { error: "Use a sigla do estado do CRECI com 2 letras, como SP." };
  const supabase = await createClient();
  const { error } = await supabase.from("organizations").update({
    name, phone: orNull(t(fd.get("phone"), 30)), email: orNull(email), address_text: orNull(t(fd.get("address_text"), 250)),
    creci: orNull(t(fd.get("creci"), 30)), creci_state: orNull(creci_state),
  }).eq("id", ws.organization.id);
  if (error) return { error: "Não foi possível salvar. Tente novamente." };
  revalidatePath("/app", "layout");
  return { message: "Dados do negócio salvos." };
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const current = String(fd.get("current") ?? "");
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (!current) return { error: "Informe a senha atual." };
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  if (password !== confirm) return { error: "As senhas não conferem." };
  if (password === current) return { error: "A nova senha precisa ser diferente da atual." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return { error: "Sessão expirada. Entre novamente." };
  const { error: signErr } = await supabase.auth.signInWithPassword({ email: user.email, password: current });
  if (signErr) return { error: "A senha atual está incorreta." };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "Essa senha não foi aceita. Evite senhas muito comuns e tente outra." };
  return { message: "Senha alterada." };
}
