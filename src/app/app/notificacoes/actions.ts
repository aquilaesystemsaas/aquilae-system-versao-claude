"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { isEvent } from "@/lib/notifications";

export async function markAllRead(): Promise<{ ok: boolean }> {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { error } = await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", ws.userId).is("read_at", null);
  revalidatePath("/app", "layout");
  return { ok: !error };
}

export async function setNotificationPreference(event: string, channel: string, enabled: boolean): Promise<{ ok: boolean }> {
  if (!isEvent(event) || (channel !== "in_app" && channel !== "push")) return { ok: false };
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { error } = await supabase.from("notification_preferences").upsert(
    { user_id: ws.userId, organization_id: ws.organization.id, event_type: event, channel, enabled: Boolean(enabled), updated_at: new Date().toISOString() },
    { onConflict: "user_id,organization_id,event_type,channel" },
  );
  return { ok: !error };
}
