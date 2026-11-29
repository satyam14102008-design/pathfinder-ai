import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { getResourcesForSkill } from "@/lib/data/resources";

const AddTaskSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional(),
  estimatedHours: z.number().min(0.5).max(20).default(2),
});

export async function POST(request: Request) {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = AddTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid task payload" }, { status: 400 });
  }

  const roadmap = await prisma.roadmap.findFirst({
    where: { userId: ctx.user.id, isActive: true },
    include: { phases: { include: { tasks: true }, orderBy: { order: "asc" } } },
  });

  if (!roadmap || roadmap.phases.length === 0) {
    return NextResponse.json({ error: "No active roadmap found" }, { status: 404 });
  }

  const targetPhase =
    roadmap.phases.find((p) => p.tasks.some((t) => !t.completed)) ?? roadmap.phases[0];

  const task = await prisma.roadmapTask.create({
    data: {
      phaseId: targetPhase.id,
      order: targetPhase.tasks.length + 1,
      weekNumber: targetPhase.startWeek,
      title: parsed.data.title,
      description: parsed.data.description ?? "Added via AI Career Mentor.",
      estimatedHours: parsed.data.estimatedHours,
      resources: JSON.stringify(getResourcesForSkill(parsed.data.title)),
      completed: false,
    },
  });

  return NextResponse.json({ ok: true, task });
}
