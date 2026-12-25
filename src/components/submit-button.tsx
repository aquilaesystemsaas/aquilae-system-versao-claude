"use client";
import { useFormStatus } from "react-dom";

export function SubmitButton({ children, pending: label }: { children: React.ReactNode; pending?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-gold w-full">
      {pending && <span className="spin" aria-hidden="true" />}{pending ? (label ?? "Aguarde").replace(/\.+$/, "") : children}
    </button>
  );
}
