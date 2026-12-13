import { AppShell } from "@/components/app-shell";
import { getWorkspace } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const ws = await getWorkspace();
  return <AppShell ws={ws}>{children}</AppShell>;
}
