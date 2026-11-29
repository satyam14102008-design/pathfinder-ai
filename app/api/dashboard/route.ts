import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { analyseSkillGap, dailyFocus } from "@/lib/ai";
import { CAREER_ROLES, getRoleBySlug } from "@/lib/data/careers";
import { safeJsonParse } from "@/lib/utils";

export async function GET() {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const roleSlug =
    ctx.profile.targetRoleSlug && ctx.profile.targetRoleSlug !== "not-sure"
      ? ctx.profile.targetRoleSlug
      : CAREER_ROLES[0].slug;
  const role = getRoleBySlug(roleSlug) ?? CAREER_ROLES[0];

  const [gapAnalysis, roadmap, userProjects, quizAttempts, activityLogs] = await Promise.all([
    analyseSkillGap(ctx.profile, role.slug),
    prisma.roadmap.findFirst({
      where: { userId: ctx.user.id, isActive: true },
      include: { phases: { include: { tasks: true }, orderBy: { order: "asc" } } },
    }),
    prisma.userProject.findMany({
      where: { userId: ctx.user.id },
      include: { project: true },
      orderBy: { startedAt: "desc" },
    }),
    prisma.quizAttempt.findMany({
      where: { userId: ctx.user.id },
      orderBy: { createdAt: "asc" },
    }),
    prisma.activityLog.findMany({
      where: { userId: ctx.user.id },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
  ]);

  const allTasks =
    roadmap?.phases.flatMap((p) => p.tasks.sort((a, b) => a.order - b.order)) ?? [];
  const completedTasksCount = allTasks.filter((t) => t.completed).length;
  const upcomingTasks = allTasks.filter((t) => !t.completed).slice(0, 4);
  const nextTask = upcomingTasks[0]
    ? {
        title: upcomingTasks[0].title,
        estimatedHours: upcomingTasks[0].estimatedHours,
        weekNumber: upcomingTasks[0].weekNumber,
      }
    : null;

  const focus = await dailyFocus(ctx.profile, nextTask, gapAnalysis.readinessScore);

  // Build 14-day streak heatmap + 7-day hours chart
  const today = new Date();
  const hoursByDate = new Map<string, number>();
  for (const log of activityLogs) {
    hoursByDate.set(log.dateKey, (hoursByDate.get(log.dateKey) ?? 0) + log.hoursLogged);
  }

  const heatmap = Array.from({ length: 14 }, (_, idx) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (13 - idx));
    const key = d.toISOString().slice(0, 10);
    const hrs = Number((hoursByDate.get(key) ?? 0).toFixed(1));
    return {
      date: key,
      label: d.toLocaleDateString("en-US", { weekday: "short", day: "numeric" }),
      hours: hrs,
    };
  });

  const weeklyHoursChart = heatmap.slice(-7).map((d) => ({
    day: d.label.split(" ")[0],
    hours: d.hours,
    target: Number((ctx.profile.hoursPerWeek / 7).toFixed(1)),
  }));

  // Skill growth chart (quiz scores + baseline)
  const skillGrowth =
    quizAttempts.length > 0
      ? quizAttempts.map((q, i) => ({
          label: `${q.skillArea.split(" ")[0]} #${i + 1}`,
          score: q.percentage,
        }))
      : ctx.profile.skills.slice(0, 5).map((s) => ({
          label: s.name.split(" ")[0],
          score: s.verifiedScore ?? (s.level === "Advanced" ? 80 : s.level === "Intermediate" ? 55 : 28),
        }));

  const activeProject = userProjects.find((up) => up.status === "in_progress") ?? userProjects[0] ?? null;

  return NextResponse.json({
    profile: ctx.profile,
    targetRole: {
      slug: role.slug,
      title: role.title,
      isExploring: ctx.profile.targetRoleSlug === "not-sure",
    },
    readinessScore: gapAnalysis.readinessScore,
    focus,
    stats: {
      tasksCompleted: completedTasksCount,
      totalTasks: allTasks.length,
      projectsCompleted: userProjects.filter((u) => u.status === "completed").length,
      quizzesTaken: quizAttempts.length,
      streakDays: ctx.profile.streakDays,
      totalHoursLogged: Number(ctx.profile.totalHoursLogged.toFixed(1)),
      xpPoints: ctx.profile.xpPoints,
    },
    weeklyHoursChart,
    heatmap,
    skillGrowth,
    upcomingTasks,
    activeProject: activeProject
      ? {
          id: activeProject.project.id,
          title: activeProject.project.title,
          status: activeProject.status,
          difficulty: activeProject.project.difficulty,
          milestones: safeJsonParse<string[]>(activeProject.project.milestones, []),
          completedMilestones: safeJsonParse<number[]>(activeProject.completedMilestones, []),
        }
      : null,
    badges: ctx.profile.badges,
    recentActivity: activityLogs.slice(0, 6),
    weeklyReport: {
      headline: `Weekly AI Progress Report — ${role.title}`,
      summary: `${ctx.profile.name.split(" ")[0]} logged ${weeklyHoursChart
        .reduce((s, d) => s + d.hours, 0)
        .toFixed(1)}h across the last 7 days (${completedTasksCount}/${
        allTasks.length || 1
      } roadmap tasks complete). Top priority next: ${
        gapAnalysis.gaps[0]?.skill ?? "core project execution"
      }.`,
    },
  });
}
