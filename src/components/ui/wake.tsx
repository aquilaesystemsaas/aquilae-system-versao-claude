"use client";
import { useEffect, useReducer } from "react";
import { WAKE } from "@/lib/act";

/** Não desenha nada: muda um número a cada toque de act() para o React aplicar a atualização que ficou esperando. */
export function Wake() {
  const [, tick] = useReducer((n: number) => n + 1, 0);
  useEffect(() => { window.addEventListener(WAKE, tick); return () => window.removeEventListener(WAKE, tick); }, []);
  return null;
}
