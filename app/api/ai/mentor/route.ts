import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { analyseSkillGap, mentorChat } from "@/lib/ai";
import { CAREER_ROLES } from "@/lib/data/careers";
import { safeJsonParse } from "@/lib/utils";
import { MentorAction } from "@/lib/types";

export async function GET() {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await prisma.mentorMessage.findMany({
    where: { userId: ctx.user.id },
    orderBy: { createdAt: "asc" },
    take: 40,
  });

  return NextResponse.json({
    messages: rows.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      actions: safeJsonParse<MentorAction[]>(m.actions, []),
      source: m.source,
    })),
  });
}

const ChatSchema = z.object({
  message: z.string().min(1).max(1500),
});

export async function POST(request: Request) {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = ChatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  await prisma.mentorMessage.create({
    data: {
      userId: ctx.user.id,
      role: "user",
      content: parsed.data.message,
      actions: "[]",
    },
  });

  const history = await prisma.mentorMessage.findMany({
    where: { userId: ctx.user.id },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  const roleSlug =
    ctx.profile.targetRoleSlug && ctx.profile.targetRoleSlug !== "not-sure"
      ? ctx.profile.targetRoleSlug
      : CAREER_ROLES[0].slug;
  const gap = await analyseSkillGap(ctx.profile, roleSlug);

  const activeRoadmap = await prisma.roadmap.findFirst({
    where: { userId: ctx.user.id, isActive: true },
    include: { phases: { include: { tasks: true }, orderBy: { order: "asc" } } },
  });
  const nextTask = activeRoadmap?.phases
    .flatMap((p) => p.tasks)
    .find((t) => !t.completed);

  const reply = await mentorChat(
    ctx.profile,
    parsed.data.message,
    history.reverse().map((h) => ({ role: h.role, content: h.content })),
    gap.readinessScore,
    nextTask?.title
  );

  await prisma.mentorMessage.create({
    data: {
      userId: ctx.user.id,
      role: "assistant",
      content: reply.reply,
      actions: JSON.stringify(reply.suggestedActions),
      source: reply.source,
    },
  });

  return NextResponse.json(reply);
}
