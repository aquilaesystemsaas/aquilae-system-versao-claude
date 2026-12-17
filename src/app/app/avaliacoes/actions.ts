"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";

export const submissionStatuses = {
  new: "Novo",
  reviewing: "Em contato",
  valued: "Avaliado",
  accepted: "Captado",
  rejected: "Perdido",
} as const;
export type SubmissionStatus = keyof typeof submissionStatuses;

export async function updateSubmission(id: string, status: SubmissionStatus, notes: string): Promise<{ ok: boolean; error?: string }> {
  const ws = await getWorkspace();
  if (!(status in submissionStatuses)) return { ok: false, error: "Situação inválida." };
  const supabase = await createClient();
  const { error } = await supabase.from("property_submissions").update({ status, broker_notes: notes.trim().slice(0, 5000) || null }).eq("id", id).eq("organization_id", ws.organization.id);
  if (error) return { ok: false, error: "Não foi possível salvar." };
  revalidatePath("/app/avaliacoes");
  revalidatePath("/app", "layout");
  return { ok: true };
}

export async function deleteSubmission(id: string): Promise<{ ok: boolean; error?: string }> {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { data: row } = await supabase.from("property_submissions").select("photo_paths").eq("id", id).eq("organization_id", ws.organization.id).maybeSingle();
  if (!row) return { ok: false, error: "Pedido não encontrado." };
  if (row.photo_paths?.length) await supabase.storage.from("submission-uploads").remove(row.photo_paths as string[]);
  const { error } = await supabase.from("property_submissions").delete().eq("id", id).eq("organization_id", ws.organization.id);
  if (error) return { ok: false, error: "Não foi possível excluir." };
  revalidatePath("/app/avaliacoes");
  revalidatePath("/app", "layout");
  return { ok: true };
}
