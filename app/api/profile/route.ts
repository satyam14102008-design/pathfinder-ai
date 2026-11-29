import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { generateRoadmap } from "@/lib/ai";
import { getTodayDateKey } from "@/lib/utils";

const ProfileUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  degree: z.string().optional(),
  year: z.string().optional(),
  college: z.string().optional(),
  interests: z.array(z.string()).optional(),
  skills: z
    .array(
      z.object({
        name: z.string(),
        level: z.enum(["Beginner", "Intermediate", "Advanced"]),
        verifiedScore: z.number().optional(),
      })
    )
    .optional(),
  targetRoleSlug: z.string().optional(),
  hoursPerWeek: z.number().min(2).max(60).optional(),
  timelineWeeks: z.number().min(4).max(52).optional(),
  onboardingCompleted: z.boolean().optional(),
  buildInitialRoadmap: z.boolean().optional(),
});

export async function GET() {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(ctx);
}

export async function PUT(request: Request) {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = ProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.name) {
      await prisma.user.update({
        where: { id: ctx.user.id },
        data: { name: d.name.trim() },
      });
    }

    const updated = await prisma.studentProfile.update({
      where: { userId: ctx.user.id },
      data: {
        ...(d.degree !== undefined && { degree: d.degree }),
        ...(d.year !== undefined && { year: d.year }),
        ...(d.college !== undefined && { college: d.college }),
        ...(d.interests !== undefined && { interests: JSON.stringify(d.interests) }),
        ...(d.skills !== undefined && { skills: JSON.stringify(d.skills) }),
        ...(d.targetRoleSlug !== undefined && { targetRoleSlug: d.targetRoleSlug }),
        ...(d.hoursPerWeek !== undefined && { hoursPerWeek: d.hoursPerWeek }),
        ...(d.timelineWeeks !== undefined && { timelineWeeks: d.timelineWeeks }),
        ...(d.onboardingCompleted !== undefined && { onboardingCompleted: d.onboardingCompleted }),
      },
    });

    if (d.onboardingCompleted && d.buildInitialRoadmap) {
      const nextCtx = {
        ...ctx.profile,
        degree: d.degree ?? ctx.profile.degree,
        year: d.year ?? ctx.profile.year,
        college: d.college ?? ctx.profile.college,
        interests: d.interests ?? ctx.profile.interests,
        skills: d.skills ?? ctx.profile.skills,
        targetRoleSlug: d.targetRoleSlug ?? ctx.profile.targetRoleSlug,
        hoursPerWeek: d.hoursPerWeek ?? ctx.profile.hoursPerWeek,
        timelineWeeks: d.timelineWeeks ?? ctx.profile.timelineWeeks,
      };

      const roleSlug =
        nextCtx.targetRoleSlug && nextCtx.targetRoleSlug !== "not-sure"
          ? nextCtx.targetRoleSlug
          : "full-stack-developer";

      const plan = await generateRoadmap(nextCtx, roleSlug);

      await prisma.roadmap.updateMany({
        where: { userId: ctx.user.id, isActive: true },
        data: { isActive: false },
      });

      await prisma.roadmap.create({
        data: {
          userId: ctx.user.id,
          targetRoleSlug: roleSlug,
          title: plan.title,
          totalWeeks: plan.totalWeeks,
          hoursPerWeek: plan.hoursPerWeek,
          totalHours: plan.totalHours,
          summary: plan.summary,
          source: plan.source,
          personalisationInputs: JSON.stringify(plan.personalisationInputs),
          isActive: true,
          phases: {
            create: plan.phases.map((phase) => ({
              order: phase.order,
              weekRange: phase.weekRange,
              startWeek: phase.startWeek,
              endWeek: phase.endWeek,
              title: phase.title,
              focus: phase.focus,
              checkpoint: phase.checkpoint,
              tasks: {
                create: phase.tasks.map((task) => ({
                  order: task.order,
                  weekNumber: task.weekNumber,
                  title: task.title,
                  description: task.description,
                  estimatedHours: task.estimatedHours,
                  resources: JSON.stringify(task.resources),
                  completed: false,
                })),
              },
            })),
          },
        },
      });

      await prisma.activityLog.create({
        data: {
          userId: ctx.user.id,
          type: "onboarding_completed",
          title: "Completed profile & generated personalised roadmap",
          hoursLogged: 0.5,
          xpEarned: 50,
          dateKey: getTodayDateKey(),
        },
      });

      await prisma.studentProfile.update({
        where: { userId: ctx.user.id },
        data: { xpPoints: { increment: 50 }, streakDays: Math.max(1, updated.streakDays) },
      });
    }

    return NextResponse.json({ ok: true, profile: updated });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Failed to save profile" }, { status: 500 });
  }
}
