// Envia um aviso da Aquilae para os aparelhos da pessoa (Web Push).
// Recebe só o número do aviso. O conteúdo vem do banco, e cada aviso é enviado uma única vez.
// A chave privada fica no cofre do banco (Vault); nada secreto fica neste arquivo.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HOSTS = /^(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]*push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)$/;
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });

type Sub = { id: string; endpoint: string; p256dh: string; auth: string };

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const { id } = await req.json().catch(() => ({ id: null }));
  if (id !== null && (typeof id !== "string" || !UUID.test(id))) return json({ error: "id" }, 400);

  let { data: job, error } = await db.rpc("push_claim", { p_id: id });
  if (error) { console.error("push_claim", error.message); return json({ error: "claim" }, 500); }
  if (job?.need_keys) {
    const k = webpush.generateVAPIDKeys();
    const { error: e } = await db.rpc("push_keys_init", { p_public: k.publicKey, p_private: k.privateKey });
    if (e) { console.error("push_keys_init", e.message); return json({ error: "keys" }, 500); }
    ({ data: job } = await db.rpc("push_claim", { p_id: id }));
  }
  if (!job) return json({ ok: true, sent: 0 });

  const payload = JSON.stringify({ id: job.id, title: job.title, body: job.body ?? "", type: job.type, unread: job.unread });
  const ok: string[] = [], gone: string[] = [], failed: number[] = [];
  await Promise.all((job.subs as Sub[]).map(async (s) => {
    try {
      if (!HOSTS.test(new URL(s.endpoint).hostname)) { gone.push(s.id); return; }
      const r = webpush.generateRequestDetails({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, {
        vapidDetails: { subject: "https://aquilae-system-versao-claude.vercel.app", publicKey: job.public, privateKey: job.private },
        TTL: 60 * 60 * 12, urgency: "high",
      });
      const res = await fetch(r.endpoint, { method: "POST", headers: r.headers as Record<string, string>, body: r.body, signal: AbortSignal.timeout(9000) });
      if (res.ok) ok.push(s.id);
      else if (res.status === 404 || res.status === 410) gone.push(s.id);
      else { failed.push(res.status); console.error("push", res.status, (await res.text()).slice(0, 200)); }
    } catch (e) { failed.push(0); console.error("push", (e as Error).message); }
  }));
  if (ok.length || gone.length) await db.rpc("push_report", { p_ok: ok, p_gone: gone });
  return json({ ok: true, sent: ok.length, gone: gone.length, failed });
});
