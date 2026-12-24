import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/utils";
import { AcceptTermsForm } from "@/components/accept-terms-form";

export const metadata: Metadata = { title: "Aceitar os termos" };
export const dynamic = "force-dynamic";

export default async function AcceptTermsPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("full_name, terms_accepted_at").eq("id", user.id).maybeSingle();
  if (profile?.terms_accepted_at) redirect(next);
  const first = (profile?.full_name || "").split(" ")[0];
  return (
    <>
      <h1 className="text-center font-display text-3xl sm:text-4xl">{first ? `Falta pouco, ${first}.` : "Falta pouco."}</h1>
      <p className="mb-7 mt-2 text-center text-muted">Sua conta foi criada. Para entrar no painel, confirme que você leu e aceita os nossos termos.</p>
      <AcceptTermsForm next={next} />
    </>
  );
}
