import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { recommendProjects } from "@/lib/ai";
import { CAREER_ROLES } from "@/lib/data/careers";
import { getTodayDateKey, safeJsonParse } from "@/lib/utils";

export async function GET(request: Request) {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const roleSlug =
    searchParams.get("roleSlug") ??
    (ctx.profile.targetRoleSlug !== "not-sure"
      ? ctx.profile.targetRoleSlug
      : CAREER_ROLES[0].slug);

  const dbProjects = await prisma.project.findMany({
    where: { roleSlug },
  });

  const userProjects = await prisma.userProject.findMany({
    where: { userId: ctx.user.id },
    include: { project: true },
  });

  const aiRecs = await recommendProjects(ctx.profile, roleSlug);
  const trackedByProjectId = new Map(userProjects.map((up) => [up.projectId, up]));

  const projects = dbProjects.map((p) => {
    const tracked = trackedByProjectId.get(p.id);
    const matchRec = aiRecs.curated.find((c) => c.slug === p.slug);
    return {
      id: p.id,
      slug: p.slug,
      roleSlug: p.roleSlug,
      title: p.title,
      description: p.description,
      difficulty: p.difficulty,
      estimatedHours: p.estimatedHours,
      skills: safeJsonParse<string[]>(p.skills, []),
      portfolioImpact: p.portfolioImpact,
      techStack: safeJsonParse<string[]>(p.techStack, []),
      features: safeJsonParse<string[]>(p.features, []),
      milestones: safeJsonParse<string[]>(p.milestones, []),
      whyItFits:
        tracked?.whyItFits ||
        matchRec?.whyItFits ||
        "Curated portfolio project matched to your target role.",
      tracking: tracked
        ? {
            id: tracked.id,
            status: tracked.status,
            githubUrl: tracked.githubUrl,
            completedMilestones: safeJsonParse<number[]>(tracked.completedMilestones, []),
          }
        : null,
    };
  });

  return NextResponse.json({
    roleSlug,
    projects,
    aiIdeas: aiRecs.aiIdeas,
    source: aiRecs.source,
    roles: CAREER_ROLES.map((r) => ({ slug: r.slug, title: r.title })),
  });
}

const ProjectActionSchema = z.object({
  projectId: z.string(),
  action: z.enum(["start", "toggle_milestone", "complete"]),
  milestoneIndex: z.number().optional(),
  githubUrl: z.string().optional(),
  whyItFits: z.string().optional(),
});

export async function POST(request: Request) {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = ProjectActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid project action" }, { status: 400 });
  }

  const project = await prisma.project.findUnique({ where: { id: parsed.data.projectId } });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const existing = await prisma.userProject.findUnique({
    where: { userId_projectId: { userId: ctx.user.id, projectId: project.id } },
  });

  const badges = new Set(ctx.profile.badges);

  if (parsed.data.action === "start") {
    const up = await prisma.userProject.upsert({
      where: { userId_projectId: { userId: ctx.user.id, projectId: project.id } },
      update: { status: "in_progress" },
      create: {
        userId: ctx.user.id,
        projectId: project.id,
        status: "in_progress",
        whyItFits: parsed.data.whyItFits ?? "",
        completedMilestones: "[]",
      },
    });
    badges.add("Project Builder");
    await prisma.studentProfile.update({
      where: { userId: ctx.user.id },
      data: { badges: JSON.stringify(Array.from(badges)), xpPoints: { increment: 25 } },
    });
    await prisma.activityLog.create({
      data: {
        userId: ctx.user.id,
        type: "project_started",
        title: `Started project: ${project.title}`,
        hoursLogged: 0.5,
        xpEarned: 25,
        dateKey: getTodayDateKey(),
      },
    });
    return NextResponse.json({ ok: true, tracking: up });
  }

  if (parsed.data.action === "toggle_milestone" && typeof parsed.data.milestoneIndex === "number") {
    const currentMilestones = existing
      ? safeJsonParse<number[]>(existing.completedMilestones, [])
      : [];
    const idx = parsed.data.milestoneIndex;
    const nextMilestones = currentMilestones.includes(idx)
      ? currentMilestones.filter((m) => m !== idx)
      : [...currentMilestones, idx];

    const up = await prisma.userProject.upsert({
      where: { userId_projectId: { userId: ctx.user.id, projectId: project.id } },
      update: {
        completedMilestones: JSON.stringify(nextMilestones),
        status: existing?.status === "completed" ? "completed" : "in_progress",
      },
      create: {
        userId: ctx.user.id,
        projectId: project.id,
        status: "in_progress",
        completedMilestones: JSON.stringify(nextMilestones),
      },
    });
    return NextResponse.json({ ok: true, completedMilestones: nextMilestones, tracking: up });
  }

  if (parsed.data.action === "complete") {
    const milestonesArr = safeJsonParse<string[]>(project.milestones, []);
    const allIndices = milestonesArr.map((_, i) => i);
    const up = await prisma.userProject.upsert({
      where: { userId_projectId: { userId: ctx.user.id, projectId: project.id } },
      update: {
        status: "completed",
        githubUrl: parsed.data.githubUrl ?? existing?.githubUrl ?? "",
        completedMilestones: JSON.stringify(allIndices),
        completedAt: new Date(),
      },
      create: {
        userId: ctx.user.id,
        projectId: project.id,
        status: "completed",
        githubUrl: parsed.data.githubUrl ?? "",
        completedMilestones: JSON.stringify(allIndices),
        completedAt: new Date(),
      },
    });
    badges.add("Portfolio Shipper");
    await prisma.studentProfile.update({
      where: { userId: ctx.user.id },
      data: {
        badges: JSON.stringify(Array.from(badges)),
        xpPoints: { increment: 100 },
        totalHoursLogged: { increment: 4 },
      },
    });
    await prisma.activityLog.create({
      data: {
        userId: ctx.user.id,
        type: "project_completed",
        title: `Completed project: ${project.title}`,
        hoursLogged: 4,
        xpEarned: 100,
        dateKey: getTodayDateKey(),
      },
    });
    return NextResponse.json({ ok: true, tracking: up, badges: Array.from(badges) });
  }

  return NextResponse.json({ error: "Unhandled action" }, { status: 400 });
}
