import { NextResponse } from "next/server";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { analyseSkillGap } from "@/lib/ai";
import { CAREER_ROLES } from "@/lib/data/careers";

export async function GET(request: Request) {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const requestedRole = searchParams.get("roleSlug");
  const simulatedHours = Number(searchParams.get("hoursPerWeek"));

  const roleSlug =
    requestedRole && requestedRole !== "not-sure"
      ? requestedRole
      : ctx.profile.targetRoleSlug && ctx.profile.targetRoleSlug !== "not-sure"
      ? ctx.profile.targetRoleSlug
      : CAREER_ROLES[0].slug;

  const effectiveProfile =
    !Number.isNaN(simulatedHours) && simulatedHours >= 2
      ? { ...ctx.profile, hoursPerWeek: simulatedHours }
      : ctx.profile;

  const analysis = await analyseSkillGap(effectiveProfile, roleSlug);

  return NextResponse.json({
    ...analysis,
    roles: CAREER_ROLES.map((r) => ({ slug: r.slug, title: r.title, category: r.category })),
    userHoursPerWeek: effectiveProfile.hoursPerWeek,
    userTimelineWeeks: effectiveProfile.timelineWeeks,
  });
}
