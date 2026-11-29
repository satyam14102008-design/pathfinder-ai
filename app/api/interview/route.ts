import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { evaluateAnswer, generateInterviewQuestions } from "@/lib/ai";
import { CAREER_ROLES, getRoleBySlug } from "@/lib/data/careers";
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

  const role = getRoleBySlug(roleSlug) ?? CAREER_ROLES[0];
  const generated = await generateInterviewQuestions(ctx.profile, role.slug);

  const history = await prisma.mockInterviewSession.findMany({
    where: { userId: ctx.user.id },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const profileRow = await prisma.studentProfile.findUnique({
    where: { userId: ctx.user.id },
  });

  return NextResponse.json({
    roleSlug: role.slug,
    roleTitle: role.title,
    ...generated,
    resumeChecklist: role.resumeChecklist,
    checkedResumeItems: safeJsonParse<Record<string, boolean>>(profileRow?.resumeChecklist, {}),
    history: history.map((h) => ({
      ...h,
      strengths: safeJsonParse<string[]>(h.strengths, []),
      improvements: safeJsonParse<string[]>(h.improvements, []),
    })),
    roles: CAREER_ROLES.map((r) => ({ slug: r.slug, title: r.title })),
  });
}

const EvalSchema = z.object({
  roleSlug: z.string(),
  topic: z.string(),
  question: z.string(),
  userAnswer: z.string().min(5, "Write a short answer before submitting."),
});

export async function POST(request: Request) {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = EvalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid answer" },
      { status: 400 }
    );
  }

  const evaluation = await evaluateAnswer(
    ctx.profile,
    parsed.data.roleSlug,
    parsed.data.question,
    parsed.data.userAnswer
  );

  const saved = await prisma.mockInterviewSession.create({
    data: {
      userId: ctx.user.id,
      roleSlug: parsed.data.roleSlug,
      topic: parsed.data.topic,
      question: parsed.data.question,
      userAnswer: parsed.data.userAnswer,
      score: evaluation.score,
      strengths: JSON.stringify(evaluation.strengths),
      improvements: JSON.stringify(evaluation.improvements),
      modelAnswer: evaluation.modelAnswer,
      source: evaluation.source,
    },
  });

  await prisma.studentProfile.update({
    where: { userId: ctx.user.id },
    data: { xpPoints: { increment: 35 }, totalHoursLogged: { increment: 0.5 } },
  });

  await prisma.activityLog.create({
    data: {
      userId: ctx.user.id,
      type: "interview_practiced",
      title: `Mock Interview (${evaluation.score}/100): ${parsed.data.topic}`,
      hoursLogged: 0.5,
      xpEarned: 35,
      dateKey: getTodayDateKey(),
    },
  });

  return NextResponse.json({
    session: {
      ...saved,
      strengths: evaluation.strengths,
      improvements: evaluation.improvements,
    },
  });
}

export async function PATCH(request: Request) {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const key = String(body.key ?? "");
  const checked = Boolean(body.checked);

  const row = await prisma.studentProfile.findUnique({ where: { userId: ctx.user.id } });
  const current = safeJsonParse<Record<string, boolean>>(row?.resumeChecklist, {});
  current[key] = checked;

  await prisma.studentProfile.update({
    where: { userId: ctx.user.id },
    data: { resumeChecklist: JSON.stringify(current) },
  });

  return NextResponse.json({ ok: true, checkedResumeItems: current });
}
