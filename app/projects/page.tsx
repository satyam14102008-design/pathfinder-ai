import { requireShellUser } from "@/lib/server-shell";
import { AppShell } from "@/components/shared/app-shell";
import { ProjectsView } from "@/components/projects/projects-view";

export default async function ProjectsPage() {
  const { shellUser } = await requireShellUser();
  return (
    <AppShell user={shellUser}>
      <ProjectsView />
    </AppShell>
  );
}
