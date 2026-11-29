import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { replanRoadmap } from "@/lib/ai";
import { CAREER_ROLES } from "@/lib/data/careers";
import { getTodayDateKey, safeJsonParse } from "@/lib/utils";
import { LearningResource } from "@/lib/types";

const ReplanSchema = z.object({
  reason: z.string().min(3),
  newHoursPerWeek: z.number().min(2).max(50),
  newWeeks: z.number().min(4).max(52),
});

export async function POST(request: Request) {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = ReplanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid replan parameters" }, { status: 400 });
  }

  const current = await prisma.roadmap.findFirst({
    where: { userId: ctx.user.id, isActive: true },
    include: { phases: { include: { tasks: true } } },
    orderBy: { createdAt: "desc" },
  });

  const completedTitles =
    current?.phases.flatMap((p) => p.tasks.filter((t) => t.completed).map((t) => t.title)) ?? [];

  const roleSlug =
    current?.targetRoleSlug ??
    (ctx.profile.targetRoleSlug !== "not-sure"
      ? ctx.profile.targetRoleSlug
      : CAREER_ROLES[0].slug);

  const replanned = await replanRoadmap(
    ctx.profile,
    roleSlug,
    parsed.data.reason,
    completedTitles,
    parsed.data.newHoursPerWeek,
    parsed.data.newWeeks
  );

  await prisma.studentProfile.update({
    where: { userId: ctx.user.id },
    data: {
      hoursPerWeek: parsed.data.newHoursPerWeek,
      timelineWeeks: parsed.data.newWeeks,
    },
  });

  await prisma.roadmap.updateMany({
    where: { userId: ctx.user.id, isActive: true },
    data: { isActive: false },
  });

  const created = await prisma.roadmap.create({
    data: {
      userId: ctx.user.id,
      targetRoleSlug: roleSlug,
      title: replanned.title,
      totalWeeks: replanned.totalWeeks,
      hoursPerWeek: replanned.hoursPerWeek,
      totalHours: replanned.totalHours,
      summary: replanned.summary,
      source: replanned.source,
      personalisationInputs: JSON.stringify(replanned.personalisationInputs),
      diffSummary: JSON.stringify(replanned.diffSummary),
      isActive: true,
      phases: {
        create: replanned.phases.map((phase) => ({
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
              completed: Boolean(task.completed),
              completedAt: task.completed ? new Date() : null,
            })),
          },
        })),
      },
    },
    include: { phases: { include: { tasks: true } } },
  });

  await prisma.activityLog.create({
    data: {
      userId: ctx.user.id,
      type: "roadmap_replanned",
      title: `Adapted roadmap (${parsed.data.newHoursPerWeek}h/wk, ${parsed.data.newWeeks} wks)`,
      hoursLogged: 0,
      xpEarned: 15,
      dateKey: getTodayDateKey(),
    },
  });

  return NextResponse.json({
    roadmap: {
      ...created,
      personalisationInputs: replanned.personalisationInputs,
      diffSummary: replanned.diffSummary,
      phases: created.phases
        .sort((a, b) => a.order - b.order)
        .map((p) => ({
          ...p,
          tasks: p.tasks
            .sort((a, b) => a.order - b.order)
            .map((t) => ({
              ...t,
              resources: safeJsonParse<LearningResource[]>(t.resources, []),
            })),
        })),
    },
  });
}
