"use client";
import { useFormStatus } from "react-dom";
import { useFormBusy } from "./ui/action-form";

export function SubmitButton({ children, pending: label }: { children: React.ReactNode; pending?: string }) {
  const status = useFormStatus(), busy = useFormBusy(), pending = status.pending || busy;
  return (
    <button type="submit" disabled={pending} className="btn btn-gold w-full">
      {pending && <span className="spin" aria-hidden="true" />}{pending ? (label ?? "Aguarde").replace(/\.+$/, "") : children}
    </button>
  );
}
