import type { FormState } from "@/app/(auth)/actions";

export function FormFeedback({ state }: { state: FormState }) {
  if (!state) return null;
  if (state.error) return <p role="alert" className="rounded-2xl bg-[color:var(--c-red-bg)] px-4 py-3 text-sm font-semibold text-[color:var(--c-red-tx)]">{state.error}</p>;
  if (state.message) return <p role="status" className="rounded-2xl bg-[color:var(--c-green-bg)] px-4 py-3 text-sm font-semibold text-[color:var(--c-green-tx)]">{state.message}</p>;
  return null;
}
