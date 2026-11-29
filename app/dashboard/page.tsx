import { requireShellUser } from "@/lib/server-shell";
import { AppShell } from "@/components/shared/app-shell";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export default async function DashboardPage() {
  const { shellUser } = await requireShellUser();
  return (
    <AppShell user={shellUser}>
      <DashboardView />
    </AppShell>
  );
}
