import { NextResponse } from "next/server";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { recommendCareers } from "@/lib/ai";
import { CAREER_ROLES } from "@/lib/data/careers";

export async function GET() {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const aiMatches = await recommendCareers(ctx.profile);
  return NextResponse.json({
    roles: CAREER_ROLES,
    targetRoleSlug: ctx.profile.targetRoleSlug,
    ...aiMatches,
  });
}
