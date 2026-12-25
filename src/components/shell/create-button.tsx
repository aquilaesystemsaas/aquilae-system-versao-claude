"use client";
import type { ReactNode } from "react";
import { openCreate, type CreateSeed } from "./bus";

/** Botão que abre a criação rápida já na opção certa. */
export function CreateButton({ seed, className, children, label }: { seed: CreateSeed; className?: string; children: ReactNode; label?: string }) {
  return <button type="button" className={className} aria-label={label} onClick={() => openCreate(seed)}>{children}</button>;
}
