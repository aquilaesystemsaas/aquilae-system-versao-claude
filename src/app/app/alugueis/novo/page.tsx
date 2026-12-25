import type { Metadata } from "next";
import { PageHead } from "@/components/ui/page";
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
    <div className="narrow">
      <PageHead back={{ href: "/app/alugueis", label: "Aluguéis" }} title="Novo aluguel" note="Escolha o imóvel e o inquilino. O valor vem do cadastro." />
      <RentalForm v={{ property_id: "", property_label: "", contact_id: "", tenant_name: "", tenant_phone: "", amount: "", due_day: "", first_due: "", end_date: "", notes: "" }} properties={properties} contacts={contacts} submitLabel="Cadastrar aluguel" />
    </div>
  );
}
