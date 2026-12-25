import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { rentalOptions } from "@/lib/rental-options";
import { RentalForm } from "@/components/rentals/rental-form";

export const metadata: Metadata = { title: "Novo aluguel" };
export const dynamic = "force-dynamic";

export default async function NewRentalPage() {
  const ws = await getWorkspace();
  const supabase = await createClient();
  const { properties, contacts } = await rentalOptions(supabase, ws.organization.id);
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/app/alugueis" className="text-sm text-muted underline">← Voltar aos aluguéis</Link>
      <h1 className="mt-3 font-display text-3xl">Novo aluguel</h1>
      <div className="panel mt-6 p-4 sm:p-6">
        <RentalForm v={{ property_id: "", property_label: "", contact_id: "", tenant_name: "", tenant_phone: "", amount: "", due_day: "", first_due: "", end_date: "", notes: "" }} properties={properties} contacts={contacts} submitLabel="Cadastrar aluguel" />
      </div>
    </div>
  );
}
