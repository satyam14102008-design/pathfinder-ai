import { requireShellUser } from "@/lib/server-shell";
import { AppShell } from "@/components/shared/app-shell";
import { RoadmapView } from "@/components/roadmap/roadmap-view";

export default async function RoadmapPage() {
  const { shellUser } = await requireShellUser();
  return (
    <AppShell user={shellUser}>
      <RoadmapView />
    </AppShell>
  );
}
