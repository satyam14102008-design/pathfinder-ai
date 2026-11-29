import { requireShellUser } from "@/lib/server-shell";
import { AppShell } from "@/components/shared/app-shell";
import { SkillQuizView } from "@/components/skills/skill-quiz-view";

export default async function SkillsPage() {
  const { shellUser } = await requireShellUser();
  return (
    <AppShell user={shellUser}>
      <SkillQuizView />
    </AppShell>
  );
}
