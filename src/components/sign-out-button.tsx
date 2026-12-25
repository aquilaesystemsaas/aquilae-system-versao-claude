"use client";
import { unstable_rethrow } from "next/navigation";
import { useTransition } from "react";
import { signOut } from "@/app/(auth)/actions";
import { toast } from "./ui/feedback";
import { disablePush } from "@/lib/push-client";

/** Sai da conta e desliga os avisos deste aparelho, para nada chegar depois que a pessoa saiu. */
export function SignOutButton({ className }: { className?: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" className={className} disabled={pending} onClick={() => start(async () => {
      await Promise.race([disablePush().catch(() => {}), new Promise((r) => setTimeout(r, 2500))]);
      try { await signOut(); } catch (e) { unstable_rethrow(e); toast("Não deu para sair. Confira a internet e tente de novo.", { bad: true }); }
    })}>{pending ? "Saindo..." : "Sair"}</button>
  );
}
