import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { generateRoadmap } from "@/lib/ai";
import { CAREER_ROLES } from "@/lib/data/careers";
import { getTodayDateKey, safeJsonParse } from "@/lib/utils";
import { LearningResource, RoadmapDiff } from "@/lib/types";

function formatRoadmapResponse(roadmap: {
  id: string;
  targetRoleSlug: string;
  title: string;
  totalWeeks: number;
  hoursPerWeek: number;
  totalHours: number;
  summary: string;
  source: string;
  personalisationInputs: string;
  diffSummary: string | null;
  phases: Array<{
    id: string;
    order: number;
    weekRange: string;
    startWeek: number;
    endWeek: number;
    title: string;
    focus: string;
    checkpoint: string;
    tasks: Array<{
      id: string;
      order: number;
      weekNumber: number;
      title: string;
      description: string;
      estimatedHours: number;
      resources: string;
      completed: boolean;
      completedAt: Date | null;
    }>;
  }>;
}) {
  return {
    id: roadmap.id,
    targetRoleSlug: roadmap.targetRoleSlug,
    title: roadmap.title,
    totalWeeks: roadmap.totalWeeks,
    hoursPerWeek: roadmap.hoursPerWeek,
    totalHours: roadmap.totalHours,
    summary: roadmap.summary,
    source: roadmap.source,
    personalisationInputs: safeJsonParse<string[]>(roadmap.personalisationInputs, []),
    diffSummary: roadmap.diffSummary ? safeJsonParse<RoadmapDiff | null>(roadmap.diffSummary, null) : null,
    phases: roadmap.phases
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
  };
}

export async function GET() {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let roadmap = await prisma.roadmap.findFirst({
    where: { userId: ctx.user.id, isActive: true },
    include: { phases: { include: { tasks: true } } },
    orderBy: { createdAt: "desc" },
  });

  if (!roadmap) {
    const roleSlug =
      ctx.profile.targetRoleSlug && ctx.profile.targetRoleSlug !== "not-sure"
        ? ctx.profile.targetRoleSlug
        : CAREER_ROLES[0].slug;
    const plan = await generateRoadmap(ctx.profile, roleSlug);
    roadmap = await prisma.roadmap.create({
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
      include: { phases: { include: { tasks: true } } },
    });
  }

  return NextResponse.json({ roadmap: formatRoadmapResponse(roadmap) });
}

export async function POST(request: Request) {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const roleSlug =
    typeof body.roleSlug === "string" && body.roleSlug !== "not-sure"
      ? body.roleSlug
      : ctx.profile.targetRoleSlug !== "not-sure"
      ? ctx.profile.targetRoleSlug
      : CAREER_ROLES[0].slug;
  const weeks = typeof body.weeks === "number" ? body.weeks : ctx.profile.timelineWeeks;
  const hoursPerWeek =
    typeof body.hoursPerWeek === "number" ? body.hoursPerWeek : ctx.profile.hoursPerWeek;

  const plan = await generateRoadmap(ctx.profile, roleSlug, { weeks, hoursPerWeek });

  await prisma.roadmap.updateMany({
    where: { userId: ctx.user.id, isActive: true },
    data: { isActive: false },
  });

  const created = await prisma.roadmap.create({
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
    include: { phases: { include: { tasks: true } } },
  });

  return NextResponse.json({ roadmap: formatRoadmapResponse(created) });
}

const ToggleTaskSchema = z.object({
  taskId: z.string(),
  completed: z.boolean(),
});

export async function PATCH(request: Request) {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = ToggleTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const task = await prisma.roadmapTask.findUnique({
    where: { id: parsed.data.taskId },
    include: { phase: { include: { roadmap: true } } },
  });

  if (!task || task.phase.roadmap.userId !== ctx.user.id) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const wasCompleted = task.completed;
  const nowCompleted = parsed.data.completed;

  await prisma.roadmapTask.update({
    where: { id: task.id },
    data: {
      completed: nowCompleted,
      completedAt: nowCompleted ? new Date() : null,
    },
  });

  const badges = new Set(ctx.profile.badges);
  let xpDelta = 0;
  let hoursDelta = 0;

  if (!wasCompleted && nowCompleted) {
    xpDelta = 30;
    hoursDelta = task.estimatedHours;
    badges.add("First Task Done");

    const completedCount = await prisma.roadmapTask.count({
      where: {
        phase: { roadmap: { userId: ctx.user.id, isActive: true } },
        completed: true,
      },
    });
    if (completedCount >= 5) badges.add("Milestone Crusher");

    await prisma.activityLog.create({
      data: {
        userId: ctx.user.id,
        type: "task_completed",
        title: `Completed: ${task.title}`,
        hoursLogged: task.estimatedHours,
        xpEarned: 30,
        dateKey: getTodayDateKey(),
      },
    });
  } else if (wasCompleted && !nowCompleted) {
    xpDelta = -30;
    hoursDelta = -task.estimatedHours;
  }

  const updatedProfile = await prisma.studentProfile.update({
    where: { userId: ctx.user.id },
    data: {
      xpPoints: Math.max(0, ctx.profile.xpPoints + xpDelta),
      totalHoursLogged: Math.max(0, ctx.profile.totalHoursLogged + hoursDelta),
      streakDays: nowCompleted ? Math.max(1, ctx.profile.streakDays) : ctx.profile.streakDays,
      badges: JSON.stringify(Array.from(badges)),
    },
  });

  return NextResponse.json({
    ok: true,
    xpPoints: updatedProfile.xpPoints,
    totalHoursLogged: updatedProfile.totalHoursLogged,
    badges: Array.from(badges),
  });
}
