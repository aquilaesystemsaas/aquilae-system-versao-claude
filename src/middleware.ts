import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const ROOT = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || "").toLowerCase();
const platformHost = (() => { try { return new URL(process.env.NEXT_PUBLIC_SITE_URL || "").hostname.toLowerCase(); } catch { return ""; } })();

/** Descobre qual site responde neste endereço: subdomínio da plataforma ou domínio próprio do corretor. */
async function slugForHost(host: string): Promise<string | null> {
  if (!host || host === "localhost" || host.endsWith(".vercel.app") || host === platformHost) return null;
  if (ROOT) {
    if (host === ROOT || host === `www.${ROOT}` || host === `app.${ROOT}`) return null;
    if (host.endsWith(`.${ROOT}`)) {
      const sub = host.slice(0, -(ROOT.length + 1));
      return /^[a-z0-9][a-z0-9-]{1,40}$/.test(sub) ? sub : null;
    }
  }
  try {
    const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/resolve_site_by_host`, {
      method: "POST",
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, "Content-Type": "application/json" },
      body: JSON.stringify({ p_host: host }),
      next: { revalidate: 60 },
    });
    if (!r.ok) return null;
    const slug = await r.json();
    return typeof slug === "string" ? slug : null;
  } catch { return null; }
}

export async function middleware(request: NextRequest) {
  const host = (request.headers.get("host") || "").split(":")[0].toLowerCase();
  const siteSlug = await slugForHost(host);
  if (siteSlug) {
    const url = request.nextUrl.clone();
    const p = url.pathname === "/" ? "" : url.pathname;
    url.pathname = `/s/${siteSlug}${p}`;
    const headers = new Headers(request.headers);
    headers.set("x-site-base", "");
    return NextResponse.rewrite(url, { request: { headers } });
  }

  const path = request.nextUrl.pathname;
  // Admin, login e cadastro: confirmação completa no Supabase. Resto (painel e páginas públicas): só lê/renova o cookie,
  // sem ida ao servidor do Supabase a cada clique. O painel confirma o usuário em getWorkspace() e o banco tem RLS.
  const strict = path === "/admin" || path.startsWith("/admin/") || path === "/login" || path === "/login/email" || path === "/cadastro";
  const { response, user } = await updateSession(request, strict);

  const isPrivate = path === "/app" || path.startsWith("/app/") || path === "/admin" || path.startsWith("/admin/");
  if (isPrivate && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  if (user && (path === "/login" || path === "/login/email" || path === "/cadastro")) {
    const url = request.nextUrl.clone();
    url.pathname = "/app";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|sw\\.js|mediapipe/|offline\\.html|manifest\\.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
