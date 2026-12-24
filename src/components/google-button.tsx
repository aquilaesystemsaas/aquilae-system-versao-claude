"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { rememberLogin } from "@/lib/last-login";
import { LastUsedBadge } from "./last-used";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.27-2.09 3.57-5.17 3.57-8.81z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28v-3.1H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4-3.1z" />
      <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.43-3.43C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.27 6.62l4 3.1C6.22 6.87 8.87 4.76 12 4.76z" />
    </svg>
  );
}

export function GoogleButton({ next = "/app", label = "Continuar com Google" }: { next?: string; label?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function go() {
    setBusy(true);
    setError("");
    rememberLogin("google");
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        queryParams: { prompt: "select_account" },
      },
    });
    if (err) { setBusy(false); setError("Não foi possível abrir o Google agora. Tente de novo em instantes."); }
  }

  return (
    <div>
      <button
        type="button"
        onClick={go}
        disabled={busy}
        className="relative flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full border border-[color:var(--c-line)] bg-white px-6 py-3 text-[15px] font-semibold text-[#1f2328] shadow-sm transition hover:border-gold hover:shadow-md active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
      >
        <GoogleMark />
        <span>{busy ? "Abrindo o Google..." : label}</span>
        <LastUsedBadge method="google" className="absolute -top-2.5 right-4 shadow-sm" />
      </button>
      {error && <p role="alert" className="mt-2 text-center text-sm text-[color:var(--c-red-tx)]">{error}</p>}
    </div>
  );
}

export function OrDivider({ children = "ou" }: { children?: React.ReactNode }) {
  return (
    <div className="my-6 flex items-center gap-4 text-xs uppercase tracking-widest text-muted" role="separator">
      <span className="h-px flex-1 bg-[color:var(--c-line)]" />
      <span className="flex items-center gap-2">{children}</span>
      <span className="h-px flex-1 bg-[color:var(--c-line)]" />
    </div>
  );
}
