import { redirect } from "next/navigation";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";

export default async function OnboardingPage() {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) {
    redirect("/auth");
  }

  return <OnboardingWizard initialProfile={ctx.profile} />;
}
