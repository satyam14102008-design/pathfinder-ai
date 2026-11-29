import { redirect } from "next/navigation";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { getRoleBySlug } from "@/lib/data/careers";
import { AppShellUser } from "@/components/shared/app-shell";

export async function requireShellUser(): Promise<{
  shellUser: AppShellUser;
  userId: string;
}> {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) {
    redirect("/auth");
  }
  const role = getRoleBySlug(ctx.profile.targetRoleSlug);
  return {
    userId: ctx.user.id,
    shellUser: {
      name: ctx.user.name,
      email: ctx.user.email,
      isDemo: ctx.user.isDemo,
      demoPersona: ctx.user.demoPersona,
      targetRoleTitle: role?.title ?? "Exploring Paths",
    },
  };
}
