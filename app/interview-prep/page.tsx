import { requireShellUser } from "@/lib/server-shell";
import { AppShell } from "@/components/shared/app-shell";
import { InterviewPrepView } from "@/components/interview/interview-prep-view";

export default async function InterviewPrepPage() {
  const { shellUser } = await requireShellUser();
  return (
    <AppShell user={shellUser}>
      <InterviewPrepView />
    </AppShell>
  );
}
