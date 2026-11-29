import crypto from "crypto";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CAREER_ROLES, getRoleBySlug } from "@/lib/data/careers";
import { getResourcesForSkill } from "@/lib/data/resources";
import {
  CareerRecommendationsSchema,
  DailyFocusSchema,
  InterviewEvalSchema,
  InterviewQuestionsSchema,
  MentorReplySchema,
  ProjectIdeasSchema,
  QuizQuestionsSchema,
  ReplanRoadmapSchema,
  RoadmapSchema,
  SkillGapSchema,
} from "@/lib/ai/schemas";
import {
  fallbackAnalyseSkillGap,
  fallbackDailyFocus,
  fallbackEvaluateInterview,
  fallbackGenerateQuiz,
  fallbackGenerateRoadmap,
  fallbackMentorChat,
  fallbackRecommendCareers,
  fallbackRecommendProjects,
  fallbackReplanRoadmap,
} from "@/lib/ai/fallback";
import {
  CareerRecommendationsResult,
  DailyFocusResult,
  InterviewEvaluation,
  MentorAction,
  ProfileContext,
  QuizQuestion,
  RoadmapDiff,
  RoadmapPhaseDTO,
  SkillGapAnalysisResult,
} from "@/lib/types";

const GEMINI_MODELS = ["gemini-3.8-flash", "gemini-3.5-flash-lite"] as const;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

function hashKey(feature: string, input: unknown): string {
  const str = JSON.stringify(input);
  return `${feature}:${crypto.createHash("sha256").update(str).digest("hex").slice(0, 24)}`;
}

async function getCached<T>(cacheKey: string): Promise<{ data: T; source: "ai" | "template" } | null> {
  try {
    const row = await prisma.aiCache.findUnique({ where: { cacheKey } });
    if (!row) return null;
    // Cache valid for 12 hours
    if (Date.now() - row.createdAt.getTime() > 1000 * 60 * 60 * 12) return null;
    return {
      data: JSON.parse(row.responseJson) as T,
      source: row.source === "ai" ? "ai" : "template",
    };
  } catch {
    return null;
  }
}

async function setCached(cacheKey: string, feature: string, data: unknown, source: "ai" | "template"): Promise<void> {
  try {
    await prisma.aiCache.upsert({
      where: { cacheKey },
      update: { responseJson: JSON.stringify(data), source, createdAt: new Date() },
      create: { cacheKey, feature, responseJson: JSON.stringify(data), source },
    });
  } catch {
    // Non-fatal cache failure
  }
}

async function callGeminiStructured<T>(
  prompt: string,
  schema: z.ZodSchema<T>
): Promise<T | null> {
  const client = getGeminiClient();
  if (!client) return null;

  for (const model of GEMINI_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await client.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.4,
            httpOptions: { timeout: 12000 },
          },
        });
        const text = response.text?.trim();
        if (!text) continue;
        const cleaned = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
        const parsedJson = JSON.parse(cleaned);
        const validated = schema.safeParse(parsedJson);
        if (validated.success) {
          return validated.data;
        }
      } catch {
        // Retry once or fall over to next model
      }
    }
  }
  return null;
}

function serializeProfileForPrompt(profile: ProfileContext): string {
  return JSON.stringify({
    name: profile.name,
    degree: profile.degree,
    year: profile.year,
    college: profile.college,
    interests: profile.interests,
    skills: profile.skills,
    targetRoleSlug: profile.targetRoleSlug,
    hoursPerWeek: profile.hoursPerWeek,
    timelineWeeks: profile.timelineWeeks,
    streakDays: profile.streakDays,
    totalHoursLogged: profile.totalHoursLogged,
  });
}

export async function recommendCareers(profile: ProfileContext): Promise<CareerRecommendationsResult> {
  const cacheKey = hashKey("recommendCareers", {
    skills: profile.skills,
    interests: profile.interests,
    targetRoleSlug: profile.targetRoleSlug,
    hours: profile.hoursPerWeek,
    weeks: profile.timelineWeeks,
  });
  const cached = await getCached<CareerRecommendationsResult>(cacheKey);
  if (cached) return cached.data;

  const roleCatalog = CAREER_ROLES.map((r) => ({
    slug: r.slug,
    title: r.title,
    category: r.category,
    difficulty: r.difficulty,
    requiredSkills: r.requiredSkills.map((s) => `${s.name} (target ${s.targetLevel})`),
  }));

  const prompt = `You are PathFinder AI, an expert tech career coach for students and fresh graduates.
Student Profile: ${serializeProfileForPrompt(profile)}
Available Career Roles (use ONLY these exact slugs & titles): ${JSON.stringify(roleCatalog)}

Return strict JSON matching:
{
  "recommendations": [
    {
      "slug": "string",
      "title": "string",
      "matchPercentage": number (40-98),
      "whyItFits": "2 sentences referencing the student's actual interests, skills, and weekly hours",
      "missingCoreSkills": ["string"],
      "estimatedWeeksToReady": number
    }
  ],
  "notSureGuidance": ${
    !profile.targetRoleSlug || profile.targetRoleSlug === "not-sure"
      ? '{ "recommendedPaths": ["string"], "nextStep": "string", "recommendedSkills": ["string"], "suggestedAction": "string" }'
      : "undefined (omit if target role is chosen)"
  }
}
Rank top 5 roles descending by matchPercentage.`;

  const aiResult = await callGeminiStructured(prompt, CareerRecommendationsSchema);
  if (aiResult) {
    const validSlugs = new Set(CAREER_ROLES.map((r) => r.slug));
    const filtered = aiResult.recommendations.filter((r) => validSlugs.has(r.slug));
    if (filtered.length >= 3) {
      const result: CareerRecommendationsResult = {
        recommendations: filtered,
        notSureGuidance: aiResult.notSureGuidance ?? undefined,
        source: "ai",
        personalisationInputs: [
          `Interests: ${profile.interests.join(", ") || "General Tech"}`,
          `Skills: ${profile.skills.map((s) => `${s.name} (${s.level})`).join(", ") || "Starter"}`,
          `Availability: ${profile.hoursPerWeek} hrs/week over ${profile.timelineWeeks} weeks`,
        ],
      };
      await setCached(cacheKey, "recommendCareers", result, "ai");
      return result;
    }
  }

  const fallback = fallbackRecommendCareers(profile);
  await setCached(cacheKey, "recommendCareers", fallback, "template");
  return fallback;
}

export async function analyseSkillGap(
  profile: ProfileContext,
  roleSlug: string
): Promise<SkillGapAnalysisResult> {
  const role = getRoleBySlug(roleSlug) ?? CAREER_ROLES[0];
  const cacheKey = hashKey("analyseSkillGap", {
    roleSlug: role.slug,
    skills: profile.skills,
    hours: profile.hoursPerWeek,
  });
  const cached = await getCached<SkillGapAnalysisResult>(cacheKey);
  if (cached) return cached.data;

  // Deterministic baseline ensures exact verified scores + skill names match radar chart
  const baseline = fallbackAnalyseSkillGap(profile, role.slug);

  const prompt = `You are PathFinder AI analysing a student's skill gap for ${role.title}.
Student Profile: ${serializeProfileForPrompt(profile)}
Measured Skill Baseline: ${JSON.stringify(baseline.gaps)}
Overall Computed Readiness Score: ${baseline.readinessScore}

Return strict JSON matching:
{
  "readinessScore": ${baseline.readinessScore},
  "strengths": ["specific strengths referencing their profile"],
  "gaps": [
    {
      "skill": "exact skill name from Measured Skill Baseline",
      "currentScore": number,
      "requiredScore": number,
      "gap": number,
      "priority": "Critical" | "High" | "Moderate" | "On Track",
      "whyItMatters": "specific 1-sentence reason why this skill matters for ${role.title}",
      "recommendedAction": "concrete next step for this student",
      "verified": boolean
    }
  ],
  "narrativeSummary": "2-3 personalized sentences summarizing strengths, biggest gaps, and timeline feasibility",
  "recommendedNextStep": "1 clear immediate action"
}`;

  const aiResult = await callGeminiStructured(prompt, SkillGapSchema);
  if (aiResult) {
    const result: SkillGapAnalysisResult = {
      roleSlug: role.slug,
      roleTitle: role.title,
      readinessScore: baseline.readinessScore,
      strengths: aiResult.strengths,
      gaps: aiResult.gaps,
      narrativeSummary: aiResult.narrativeSummary,
      recommendedNextStep: aiResult.recommendedNextStep,
      source: "ai",
      personalisationInputs: baseline.personalisationInputs,
    };
    await setCached(cacheKey, "analyseSkillGap", result, "ai");
    return result;
  }

  await setCached(cacheKey, "analyseSkillGap", baseline, "template");
  return baseline;
}

function validateAndFitRoadmapHours(
  phases: RoadmapPhaseDTO[],
  targetTotalHours: number
): { phases: RoadmapPhaseDTO[]; totalHours: number } {
  const currentTotal = phases.reduce(
    (sum, p) => sum + p.tasks.reduce((s, t) => s + t.estimatedHours, 0),
    0
  );
  if (currentTotal <= 0) return { phases, totalHours: 0 };

  const scale = targetTotalHours / currentTotal;
  let running = 0;
  const flatCount = phases.reduce((c, p) => c + p.tasks.length, 0);
  let idx = 0;

  const adjusted = phases.map((p) => ({
    ...p,
    tasks: p.tasks.map((t) => {
      idx += 1;
      const isLast = idx === flatCount;
      const scaled = isLast
        ? Math.max(1, Math.round((targetTotalHours - running) * 2) / 2)
        : Math.max(1, Math.round(t.estimatedHours * scale * 2) / 2);
      running += scaled;
      return { ...t, estimatedHours: scaled };
    }),
  }));

  return { phases: adjusted, totalHours: running };
}

export async function generateRoadmap(
  profile: ProfileContext,
  roleSlug: string,
  options?: { weeks?: number; hoursPerWeek?: number }
) {
  const role = getRoleBySlug(roleSlug) ?? CAREER_ROLES[0];
  const weeks = options?.weeks ?? profile.timelineWeeks ?? 12;
  const hoursPerWeek = options?.hoursPerWeek ?? profile.hoursPerWeek ?? 10;
  const targetTotalHours = weeks * hoursPerWeek;

  const prompt = `You are PathFinder AI designing a personalized learning roadmap.
Student Profile: ${serializeProfileForPrompt(profile)}
Target Role: ${role.title} (${role.requiredSkills.map((s) => `${s.name}:${s.targetLevel}`).join(", ")})
Constraints: EXACTLY ${weeks} weeks at ${hoursPerWeek} hours/week (total = ${targetTotalHours} hours).

Create 3 to 4 structured phases spanning Weeks 1 to ${weeks}. Each task must have realistic estimatedHours summing close to ${targetTotalHours}.
Return strict JSON:
{
  "title": "string",
  "summary": "2-sentence personalized summary",
  "phases": [
    {
      "order": number,
      "weekRange": "Weeks 1-4",
      "startWeek": number,
      "endWeek": number,
      "title": "string",
      "focus": "string",
      "checkpoint": "measurable milestone",
      "tasks": [
        {
          "order": number,
          "weekNumber": number,
          "title": "string",
          "description": "specific actionable instructions",
          "estimatedHours": number,
          "skillFocus": "one of the role's skills"
        }
      ]
    }
  ]
}`;

  const aiResult = await callGeminiStructured(prompt, RoadmapSchema);
  if (aiResult) {
    const mappedPhases: RoadmapPhaseDTO[] = aiResult.phases.map((p) => ({
      order: p.order,
      weekRange: p.weekRange,
      startWeek: p.startWeek,
      endWeek: p.endWeek,
      title: p.title,
      focus: p.focus,
      checkpoint: p.checkpoint,
      tasks: p.tasks.map((t) => ({
        order: t.order,
        weekNumber: Math.min(weeks, Math.max(1, t.weekNumber)),
        title: t.title,
        description: t.description,
        estimatedHours: t.estimatedHours,
        resources: getResourcesForSkill(t.skillFocus),
        completed: false,
      })),
    }));

    const fitted = validateAndFitRoadmapHours(mappedPhases, targetTotalHours);
    return {
      title: aiResult.title,
      summary: aiResult.summary,
      totalWeeks: weeks,
      hoursPerWeek,
      totalHours: fitted.totalHours,
      phases: fitted.phases,
      source: "ai" as const,
      personalisationInputs: [
        `Target Role: ${role.title}`,
        `Weekly Pace: ${hoursPerWeek} hrs/week × ${weeks} weeks = ${targetTotalHours} hrs`,
        `Existing Skills: ${profile.skills.map((s) => s.name).join(", ") || "Beginner"}`,
      ],
    };
  }

  const fallback = fallbackGenerateRoadmap(profile, role.slug, { weeks, hoursPerWeek });
  return {
    ...fallback,
    source: "template" as const,
  };
}

export async function replanRoadmap(
  profile: ProfileContext,
  roleSlug: string,
  reason: string,
  completedTaskTitles: string[],
  newHoursPerWeek: number,
  newWeeks: number
): Promise<{
  title: string;
  summary: string;
  totalWeeks: number;
  hoursPerWeek: number;
  totalHours: number;
  phases: RoadmapPhaseDTO[];
  diffSummary: RoadmapDiff;
  source: "ai" | "template";
  personalisationInputs: string[];
}> {
  const role = getRoleBySlug(roleSlug) ?? CAREER_ROLES[0];
  const targetTotalHours = newWeeks * newHoursPerWeek;

  const prompt = `You are PathFinder AI adaptively replanning a student's roadmap.
Student Profile: ${serializeProfileForPrompt(profile)}
Target Role: ${role.title}
Replan Reason: "${reason}"
Already Completed Tasks: ${JSON.stringify(completedTaskTitles)}
New Constraints: ${newWeeks} weeks at ${newHoursPerWeek} hours/week (total ${targetTotalHours} hrs).

Build an updated roadmap that respects completed work and adapts remaining scope cleanly.
Return strict JSON matching RoadmapSchema PLUS:
"diffSummary": {
  "reason": "string",
  "addedTasks": ["string"],
  "adjustedTasks": ["string"],
  "removedOrMerged": ["string"]
}`;

  const aiResult = await callGeminiStructured(prompt, ReplanRoadmapSchema);
  if (aiResult) {
    const mappedPhases: RoadmapPhaseDTO[] = aiResult.phases.map((p) => ({
      order: p.order,
      weekRange: p.weekRange,
      startWeek: p.startWeek,
      endWeek: p.endWeek,
      title: p.title,
      focus: p.focus,
      checkpoint: p.checkpoint,
      tasks: p.tasks.map((t) => ({
        order: t.order,
        weekNumber: Math.min(newWeeks, Math.max(1, t.weekNumber)),
        title: t.title,
        description: t.description,
        estimatedHours: t.estimatedHours,
        resources: getResourcesForSkill(t.skillFocus),
        completed: false,
      })),
    }));

    const fitted = validateAndFitRoadmapHours(mappedPhases, targetTotalHours);
    return {
      title: aiResult.title,
      summary: aiResult.summary,
      totalWeeks: newWeeks,
      hoursPerWeek: newHoursPerWeek,
      totalHours: fitted.totalHours,
      phases: fitted.phases,
      diffSummary: {
        ...aiResult.diffSummary,
        newWeeklyHours: newHoursPerWeek,
        newTotalWeeks: newWeeks,
      },
      source: "ai",
      personalisationInputs: [
        `Replan Trigger: ${reason}`,
        `Completed Tasks Preserved: ${completedTaskTitles.length}`,
        `New Budget: ${newHoursPerWeek} hrs/wk × ${newWeeks} wks`,
      ],
    };
  }

  const fallback = fallbackReplanRoadmap(
    profile,
    role.slug,
    reason,
    completedTaskTitles,
    newHoursPerWeek,
    newWeeks
  );
  return {
    ...fallback,
    source: "template",
  };
}

export async function generateQuiz(
  profile: ProfileContext,
  skillArea: string
): Promise<{ questions: QuizQuestion[]; source: "ai" | "template" }> {
  const prompt = `You are PathFinder AI creating an adaptive skill assessment quiz.
Skill Area: ${skillArea}
Student Context: ${profile.degree} (${profile.year}), current skills: ${JSON.stringify(profile.skills)}

Generate 8 multiple-choice questions progressing across difficulties: 3 Easy, 3 Medium, 2 Hard.
Every question must test practical understanding (no trivia), have 4 distinct options, a valid correctIndex (0-3), and a clear 1-2 sentence explanation.
Return strict JSON: { "questions": [ { "id": "q1", "question": "...", "options": ["a","b","c","d"], "correctIndex": 0, "explanation": "...", "difficulty": "Easy"|"Medium"|"Hard", "topic": "..." } ] }`;

  const aiResult = await callGeminiStructured(prompt, QuizQuestionsSchema);
  if (aiResult) {
    return { questions: aiResult.questions, source: "ai" };
  }

  return fallbackGenerateQuiz(skillArea);
}

export async function recommendProjects(profile: ProfileContext, roleSlug: string) {
  const curated = fallbackRecommendProjects(profile, roleSlug);
  const role = getRoleBySlug(roleSlug) ?? CAREER_ROLES[0];

  const prompt = `You are PathFinder AI recommending 2 personalized portfolio project ideas on top of our curated library.
Student Profile: ${serializeProfileForPrompt(profile)}
Target Role: ${role.title}

Generate 2 tailored project ideas bridging the student's interests (${profile.interests.join(", ")}) and missing skills.
Return strict JSON:
{
  "projects": [
    {
      "title": "string",
      "description": "string",
      "difficulty": "Beginner"|"Intermediate"|"Advanced",
      "estimatedHours": number,
      "skills": ["string"],
      "portfolioImpact": "Foundational"|"High"|"Standout",
      "techStack": ["string"],
      "features": ["string"],
      "milestones": ["string"],
      "whyItFits": "personalized explanation"
    }
  ]
}`;

  const aiResult = await callGeminiStructured(prompt, ProjectIdeasSchema);
  return {
    curated,
    aiIdeas: aiResult?.projects ?? [],
    source: (aiResult ? "ai" : "template") as "ai" | "template",
  };
}

export async function generateInterviewQuestions(profile: ProfileContext, roleSlug: string) {
  const role = getRoleBySlug(roleSlug) ?? CAREER_ROLES[0];
  const gapResult = fallbackAnalyseSkillGap(profile, role.slug);
  const topGaps = gapResult.gaps.slice(0, 3).map((g) => g.skill);

  const cacheKey = hashKey("interviewQuestions", { roleSlug: role.slug, topGaps });
  const cached = await getCached<{
    technicalQuestions: Array<{
      topic: string;
      difficulty: "Easy" | "Medium" | "Hard";
      question: string;
      whyAskedForYou: string;
      keyPoints: string[];
    }>;
    behavioralQuestions: Array<{ question: string; starTip: string }>;
    source: "ai" | "template";
  }>(cacheKey);
  if (cached) return cached.data;

  const prompt = `You are PathFinder AI preparing ${profile.name} for ${role.title} interviews.
Top Skill Gaps: ${topGaps.join(", ")}
Profile Skills: ${JSON.stringify(profile.skills)}

Generate 5 targeted technical questions (prioritizing their gap areas) and 3 behavioral questions with STAR tips.
Return strict JSON matching InterviewQuestionsSchema.`;

  const aiResult = await callGeminiStructured(prompt, InterviewQuestionsSchema);
  if (aiResult) {
    const out = { ...aiResult, source: "ai" as const };
    await setCached(cacheKey, "interviewQuestions", out, "ai");
    return out;
  }

  const fallbackTech = role.interviewTopics.flatMap((t) =>
    t.sampleQuestions.map((q) => ({
      topic: t.topic,
      difficulty: t.difficulty,
      question: q,
      whyAskedForYou: `Targets core ${role.title} competency alongside your ${topGaps[0] ?? "core"} focus area.`,
      keyPoints: [
        "Define core concept concisely",
        "Discuss real-world tradeoffs or edge cases",
        "Anchor with a specific project example",
      ],
    }))
  );

  const fallbackOut = {
    technicalQuestions: fallbackTech.slice(0, 6),
    behavioralQuestions: role.behavioralQuestions.map((q) => ({
      question: q,
      starTip: "Use STAR: Situation (15%), Task (15%), Your Specific Action (50%), Measurable Result (20%).",
    })),
    source: "template" as const,
  };
  await setCached(cacheKey, "interviewQuestions", fallbackOut, "template");
  return fallbackOut;
}

export async function evaluateAnswer(
  profile: ProfileContext,
  roleSlug: string,
  question: string,
  userAnswer: string
): Promise<InterviewEvaluation> {
  const role = getRoleBySlug(roleSlug) ?? CAREER_ROLES[0];

  const prompt = `You are a supportive senior ${role.title} interviewer evaluating a student's mock interview answer.
Student: ${profile.name} (${profile.degree} ${profile.year})
Question: "${question}"
Candidate Answer: "${userAnswer}"

Score honestly from 0 to 100, list concrete strengths, specific improvements, and a crisp model answer.
Return strict JSON: { "score": number, "strengths": ["string"], "improvements": ["string"], "modelAnswer": "string" }`;

  const aiResult = await callGeminiStructured(prompt, InterviewEvalSchema);
  if (aiResult) {
    return { ...aiResult, source: "ai" };
  }

  return fallbackEvaluateInterview(role.slug, question, userAnswer);
}

export async function mentorChat(
  profile: ProfileContext,
  message: string,
  history: Array<{ role: string; content: string }>,
  readinessScore: number,
  nextTaskTitle?: string
): Promise<{ reply: string; suggestedActions: MentorAction[]; source: "ai" | "template" }> {
  const role = getRoleBySlug(profile.targetRoleSlug);

  const prompt = `You are PathFinder AI Mentor, a warm, pragmatic, action-oriented tech career mentor.
Student Profile: ${serializeProfileForPrompt(profile)}
Target Role: ${role?.title ?? "Undecided"}
Current Role Readiness Score: ${readinessScore}/100
Next Uncompleted Roadmap Task: ${nextTaskTitle ?? "None"}
Recent Chat History: ${JSON.stringify(history.slice(-6))}
Student Message: "${message}"

Give a concise, encouraging, specific answer (max 120 words) referencing their real skills, readiness, or schedule.
Optionally propose up to 2 clickable actions of type "add_task" (payload: {title, description, estimatedHours}), "replan_roadmap" (payload: {reason}), or "open_page" (payload: {href}).
Return strict JSON: { "reply": "string", "suggestedActions": [...] }`;

  const aiResult = await callGeminiStructured(prompt, MentorReplySchema);
  if (aiResult) {
    return {
      reply: aiResult.reply,
      suggestedActions: aiResult.suggestedActions as MentorAction[],
      source: "ai",
    };
  }

  return fallbackMentorChat(profile, message, readinessScore, nextTaskTitle);
}

export async function dailyFocus(
  profile: ProfileContext,
  nextTask: { title: string; estimatedHours: number; weekNumber: number } | null,
  readinessScore: number
): Promise<DailyFocusResult> {
  const cacheKey = hashKey("dailyFocus", {
    userId: profile.userId,
    role: profile.targetRoleSlug,
    readinessScore,
    nextTask: nextTask?.title,
    hours: profile.hoursPerWeek,
  });
  const cached = await getCached<DailyFocusResult>(cacheKey);
  if (cached) return cached.data;

  const role = getRoleBySlug(profile.targetRoleSlug);
  const prompt = `You are PathFinder AI giving a student their single most important focus today + an honest "Reality Check".
Student Profile: ${serializeProfileForPrompt(profile)}
Target Role: ${role?.title ?? "Exploring"}
Readiness Score: ${readinessScore}/100
Next Roadmap Task: ${nextTask ? `${nextTask.title} (Week ${nextTask.weekNumber}, ${nextTask.estimatedHours}h)` : "None"}

Return strict JSON matching DailyFocusSchema:
{
  "headline": "short 3-4 word label",
  "actionTitle": "single concrete action",
  "reason": "1-2 sentences personalized to their readiness and schedule",
  "estimatedMinutes": number,
  "targetUrl": "/roadmap" | "/skills" | "/projects" | "/interview-prep" | "/careers",
  "realityCheck": {
    "status": "short status label",
    "honestAssessment": "candid 2-sentence assessment of where they stand vs entry-level hiring",
    "fastestRoute": "fastest concrete path to close the gap",
    "weeksToJobReady": number
  }
}`;

  const aiResult = await callGeminiStructured(prompt, DailyFocusSchema);
  if (aiResult) {
    const out: DailyFocusResult = {
      ...aiResult,
      source: "ai",
      personalisationInputs: [
        `Target Role: ${role?.title ?? "Undecided"}`,
        `Readiness Score: ${readinessScore}/100`,
        `Weekly Pace: ${profile.hoursPerWeek} hrs/week`,
      ],
    };
    await setCached(cacheKey, "dailyFocus", out, "ai");
    return out;
  }

  const fallback = fallbackDailyFocus(profile, nextTask, readinessScore);
  await setCached(cacheKey, "dailyFocus", fallback, "template");
  return fallback;
}
