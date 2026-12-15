import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/utils";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  // Link aberto em outro navegador/aparelho: o Supabase já confirmou o e-mail,
  // só não dá para criar a sessão aqui. Para confirmação de cadastro, é sucesso.
  if (next.startsWith("/redefinir-senha")) {
    return NextResponse.redirect(`${origin}/recuperar-senha?erro=link-expirado`);
  }
  return NextResponse.redirect(`${origin}/login?confirmado=1`);
}
