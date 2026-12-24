import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { notificationUrl, type NotificationRow } from "@/lib/notifications";

export const dynamic = "force-dynamic";

/** Abre um aviso (pela lista ou pelo celular): marca como lido e leva à tela certa. O banco só deixa mexer nos próprios avisos. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let to = "/app/notificacoes";
  if (/^[0-9a-f-]{36}$/i.test(id)) {
    const supabase = await createClient();
    const { data } = await supabase.from("notifications").select("type, data, read_at").eq("id", id).maybeSingle();
    if (data) {
      to = notificationUrl(data as Pick<NotificationRow, "type" | "data">);
      if (!data.read_at) await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id);
    }
  }
  return NextResponse.redirect(new URL(to, request.url));
}
