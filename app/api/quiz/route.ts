import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { generateQuiz } from "@/lib/ai";
import { QUIZ_SKILL_AREAS } from "@/lib/data/quiz-bank";
import { getTodayDateKey, safeJsonParse, scoreToLevel } from "@/lib/utils";
import { UserSkill } from "@/lib/types";

export async function GET(request: Request) {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const skillArea = searchParams.get("skillArea");

  const history = await prisma.quizAttempt.findMany({
    where: { userId: ctx.user.id },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  if (!skillArea) {
    return NextResponse.json({
      skillAreas: QUIZ_SKILL_AREAS,
      history: history.map((h) => ({
        ...h,
        strengths: safeJsonParse<string[]>(h.strengths, []),
        weaknesses: safeJsonParse<string[]>(h.weaknesses, []),
      })),
    });
  }

  const quiz = await generateQuiz(ctx.profile, skillArea);
  return NextResponse.json({
    skillArea,
    questions: quiz.questions,
    source: quiz.source,
  });
}

const SubmitQuizSchema = z.object({
  skillArea: z.string(),
  answers: z.array(
    z.object({
      questionId: z.string(),
      topic: z.string(),
      difficulty: z.string(),
      correct: z.boolean(),
      selectedIndex: z.number(),
    })
  ),
  difficultyReached: z.string().default("Medium"),
  source: z.string().default("template"),
});

export async function POST(request: Request) {
  const ctx = await getCurrentUserWithProfile();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = SubmitQuizSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid quiz submission" }, { status: 400 });
  }

  const { skillArea, answers, difficultyReached, source } = parsed.data;
  const maxScore = Math.max(1, answers.length);
  const score = answers.filter((a) => a.correct).length;
  const percentage = Math.round((score / maxScore) * 100);

  const strengths = Array.from(
    new Set(answers.filter((a) => a.correct).map((a) => a.topic))
  ).slice(0, 4);
  const weaknesses = Array.from(
    new Set(answers.filter((a) => !a.correct).map((a) => a.topic))
  ).slice(0, 4);

  const attempt = await prisma.quizAttempt.create({
    data: {
      userId: ctx.user.id,
      skillArea,
      score,
      maxScore,
      percentage,
      difficultyReached,
      answers: JSON.stringify(answers),
      strengths: JSON.stringify(strengths),
      weaknesses: JSON.stringify(weaknesses),
      source,
    },
  });

  // Update StudentProfile skills with verifiedScore
  const existingSkills: UserSkill[] = [...ctx.profile.skills];
  const mappedName =
    skillArea === "JavaScript & TypeScript"
      ? "TypeScript"
      : skillArea === "React & Next.js"
      ? "React"
      : skillArea === "Node.js & APIs"
      ? "Node.js"
      : skillArea === "Docker & Cloud"
      ? "Docker & Containers"
      : skillArea === "UI/UX & Design"
      ? "UI/UX & Figma"
      : skillArea === "Data Analysis & Pandas"
      ? "Pandas & NumPy"
      : skillArea === "Testing & QA"
      ? "Testing & QA Automation"
      : skillArea;

  const idx = existingSkills.findIndex(
    (s) =>
      s.name.toLowerCase() === skillArea.toLowerCase() ||
      s.name.toLowerCase() === mappedName.toLowerCase()
  );

  const derivedLevel = scoreToLevel(percentage);
  if (idx >= 0) {
    existingSkills[idx] = {
      ...existingSkills[idx],
      level: derivedLevel,
      verifiedScore: percentage,
    };
  } else {
    existingSkills.push({
      name: mappedName,
      level: derivedLevel,
      verifiedScore: percentage,
    });
  }

  const currentBadges = new Set(ctx.profile.badges);
  currentBadges.add("Quiz Taker");
  if (percentage >= 80) currentBadges.add("Quiz Master");

  await prisma.studentProfile.update({
    where: { userId: ctx.user.id },
    data: {
      skills: JSON.stringify(existingSkills),
      badges: JSON.stringify(Array.from(currentBadges)),
      xpPoints: { increment: 40 + score * 5 },
      totalHoursLogged: { increment: 0.5 },
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: ctx.user.id,
      type: "quiz_completed",
      title: `Scored ${percentage}% on ${skillArea} Skill Assessment`,
      hoursLogged: 0.5,
      xpEarned: 40 + score * 5,
      dateKey: getTodayDateKey(),
    },
  });

  return NextResponse.json({
    attempt: {
      ...attempt,
      strengths,
      weaknesses,
    },
    updatedSkill: { name: mappedName, level: derivedLevel, verifiedScore: percentage },
    newBadges: Array.from(currentBadges),
  });
}
