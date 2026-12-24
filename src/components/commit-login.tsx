"use client";
import { useEffect } from "react";
import { commitLogin } from "@/lib/last-login";

/** Fica no painel: chegou aqui, o login deu certo, então o método usado passa a ser o "Último usado". */
export function CommitLogin() {
  useEffect(() => { commitLogin(); }, []);
  return null;
}
