import { createClient } from "@/lib/supabase/server";
import { PlansGrid, type Plan } from "./plans-grid";

export async function PlansSection() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("plans")
    .select("id, code, name, description, price_monthly, price_yearly, trial_days, features")
    .order("sort_order");

  const plans: Plan[] = (data ?? []).map((p) => ({
    ...p,
    price_monthly: Number(p.price_monthly),
    price_yearly: Number(p.price_yearly),
    features: Array.isArray(p.features) ? (p.features as string[]) : [],
  }));

  return <PlansGrid plans={plans} />;
}
