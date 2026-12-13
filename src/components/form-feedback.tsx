import type { FormState } from "@/app/(auth)/actions";

export function FormFeedback({ state }: { state: FormState }) {
  if (!state) return null;
  if (state.error) return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>;
  if (state.message) return <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{state.message}</p>;
  return null;
}
