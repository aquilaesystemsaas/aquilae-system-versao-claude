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
    if (!error) {
      // Quem entra pelo Google ainda não aceitou os termos: o aceite vem antes do painel.
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase.from("profiles").select("terms_accepted_at").eq("id", user.id).maybeSingle();
        if (!profile?.terms_accepted_at) return NextResponse.redirect(`${origin}/aceitar-termos?next=${encodeURIComponent(next)}`);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }
  // Link aberto em outro navegador/aparelho: o Supabase já confirmou o e-mail,
  // só não dá para criar a sessão aqui. Para confirmação de cadastro, é sucesso.
  if (searchParams.get("error") || searchParams.get("error_description")) {
    return NextResponse.redirect(`${origin}/login?erro=google`);
  }
  if (next.startsWith("/redefinir-senha")) {
    return NextResponse.redirect(`${origin}/recuperar-senha?erro=link-expirado`);
  }
  return NextResponse.redirect(`${origin}/login?confirmado=1`);
}
