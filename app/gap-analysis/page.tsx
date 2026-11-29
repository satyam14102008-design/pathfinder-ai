import { requireShellUser } from "@/lib/server-shell";
import { AppShell } from "@/components/shared/app-shell";
import { GapAnalysisView } from "@/components/gap/gap-analysis-view";

export default async function GapAnalysisPage() {
  const { shellUser } = await requireShellUser();
  return (
    <AppShell user={shellUser}>
      <GapAnalysisView />
    </AppShell>
  );
}
