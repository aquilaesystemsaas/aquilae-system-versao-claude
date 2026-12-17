import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * strict = confirma o login no servidor do Supabase (1 viagem de rede). Sem strict, só lê o cookie de sessão
 * (renova se expirou): serve para decidir redirecionamento rápido. Os dados continuam protegidos
 * pelo RLS e a página confirma o usuário com getUser() em getWorkspace().
 */
export async function updateSession(request: NextRequest, strict = true) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(list: { name: string; value: string; options: CookieOptions }[]) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  if (!strict) {
    const { data: { session } } = await supabase.auth.getSession();
    // só interessa saber se há sessão (não lemos session.user de propósito: o cookie não é verificado aqui)
    return { response, user: session ? { soft: true } : null };
  }
  // getUser() valida o token no servidor do Supabase.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { response, user };
}
