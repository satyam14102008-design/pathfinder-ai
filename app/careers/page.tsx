import { requireShellUser } from "@/lib/server-shell";
import { AppShell } from "@/components/shared/app-shell";
import { CareersExplorer } from "@/components/careers/careers-explorer";

export default async function CareersPage() {
  const { shellUser } = await requireShellUser();
  return (
    <AppShell user={shellUser}>
      <CareersExplorer />
    </AppShell>
  );
}
