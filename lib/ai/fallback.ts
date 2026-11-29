import { CAREER_ROLES, getRoleBySlug } from "@/lib/data/careers";
import { findStaticQuizArea, STATIC_QUIZ_BANK } from "@/lib/data/quiz-bank";
import { CURATED_PROJECTS } from "@/lib/data/projects";
import { getResourcesForSkill } from "@/lib/data/resources";
import {
  CareerRecommendation,
  CareerRecommendationsResult,
  DailyFocusResult,
  InterviewEvaluation,
  MentorAction,
  ProfileContext,
  QuizQuestion,
  RoadmapDiff,
  RoadmapPhaseDTO,
  SkillGapAnalysisResult,
  SkillGapItem,
} from "@/lib/types";
import { skillLevelToScore } from "@/lib/utils";

function getSkillScoreMap(profile: ProfileContext): Map<string, { score: number; verified: boolean }> {
  const map = new Map<string, { score: number; verified: boolean }>();
  for (const s of profile.skills) {
    map.set(s.name.toLowerCase(), {
      score: skillLevelToScore(s.level, s.verifiedScore),
      verified: typeof s.verifiedScore === "number",
    });
  }
  return map;
}

function findUserSkillScore(
  skillMap: Map<string, { score: number; verified: boolean }>,
  targetSkill: string
): { score: number; verified: boolean } {
  const exact = skillMap.get(targetSkill.toLowerCase());
  if (exact) return exact;
  for (const [key, val] of skillMap.entries()) {
    if (key.includes(targetSkill.toLowerCase()) || targetSkill.toLowerCase().includes(key)) {
      return val;
    }
  }
  return { score: 8, verified: false };
}

export function fallbackRecommendCareers(profile: ProfileContext): CareerRecommendationsResult {
  const skillMap = getSkillScoreMap(profile);
  const interestsLower = profile.interests.map((i) => i.toLowerCase());

  const scored: CareerRecommendation[] = CAREER_ROLES.map((role) => {
    let weightedAchieved = 0;
    let totalWeight = 0;
    const missingCore: string[] = [];
    const matchedSkills: string[] = [];

    for (const req of role.requiredSkills) {
      totalWeight += req.weight;
      const userVal = findUserSkillScore(skillMap, req.name);
      const ratio = Math.min(1, userVal.score / req.targetLevel);
      weightedAchieved += ratio * req.weight;
      if (userVal.score >= req.targetLevel * 0.65) {
        matchedSkills.push(req.name);
      } else {
        missingCore.push(req.name);
      }
    }

    const skillScore = totalWeight > 0 ? (weightedAchieved / totalWeight) * 58 : 28;
    const matchedInterestIdx = interestsLower.findIndex(
      (i) =>
        role.category.toLowerCase().includes(i.split(" ")[0]) ||
        i.includes(role.category.toLowerCase().split(" ")[0]) ||
        role.title.toLowerCase().includes(i.split(" ")[0])
    );
    const interestMatch =
      matchedInterestIdx === 0 ? 32 : matchedInterestIdx > 0 ? 20 : 4;

    const difficultyBonus =
      profile.skills.length <= 3 && role.difficulty === "Beginner-Friendly"
        ? 8
        : profile.skills.length >= 4 && role.difficulty !== "Beginner-Friendly"
        ? 6
        : 2;

    const matchPercentage = Math.min(96, Math.max(38, Math.round(skillScore + interestMatch + difficultyBonus)));

    const totalRemainingGap = role.requiredSkills.reduce((acc, req) => {
      const userVal = findUserSkillScore(skillMap, req.name);
      return acc + Math.max(0, req.targetLevel - userVal.score) * 0.35;
    }, 0);
    const estimatedWeeks = Math.max(
      4,
      Math.min(28, Math.ceil(totalRemainingGap / Math.max(4, profile.hoursPerWeek)))
    );

    const interestSnippet =
      profile.interests.length > 0
        ? `your interest in ${profile.interests.slice(0, 2).join(" & ")}`
        : "your current tech trajectory";
    const skillSnippet =
      matchedSkills.length > 0
        ? `existing foundation in ${matchedSkills.slice(0, 2).join(" and ")}`
        : "clean slate ready for structured fundamentals";

    const whyItFits = `Strong alignment with ${interestSnippet} and your ${skillSnippet}. With ${profile.hoursPerWeek} hrs/week available, focusing on ${missingCore.slice(0, 2).join(" and ") || "portfolio projects"} will get you entry-level ready in ~${estimatedWeeks} weeks.`;

    return {
      slug: role.slug,
      title: role.title,
      matchPercentage,
      whyItFits,
      missingCoreSkills: missingCore.slice(0, 4),
      estimatedWeeksToReady: estimatedWeeks,
    };
  });

  scored.sort((a, b) => b.matchPercentage - a.matchPercentage);
  const top = scored.slice(0, 5);

  const isNotSure = !profile.targetRoleSlug || profile.targetRoleSlug === "not-sure";

  return {
    recommendations: top,
    notSureGuidance: isNotSure
      ? {
          recommendedPaths: top.slice(0, 3).map((r) => `${r.title} (${r.matchPercentage}% match)`),
          nextStep: `Take a quick 8-question Skill Check in ${top[0].missingCoreSkills[0] ?? "Python"} and compare ${top[0].title} vs ${top[1].title} side-by-side.`,
          recommendedSkills: Array.from(
            new Set(top.slice(0, 2).flatMap((r) => r.missingCoreSkills))
          ).slice(0, 5),
          suggestedAction: `Lock in ${top[0].title} as a 4-week exploration goal and build one starter project to test your daily enjoyment.`,
        }
      : undefined,
    source: "template",
    personalisationInputs: [
      `Interests: ${profile.interests.join(", ") || "General Tech"}`,
      `Skills: ${profile.skills.map((s) => `${s.name} (${s.level})`).join(", ") || "Starter"}`,
      `Availability: ${profile.hoursPerWeek} hrs/week over ${profile.timelineWeeks} weeks`,
    ],
  };
}

export function fallbackAnalyseSkillGap(profile: ProfileContext, roleSlug: string): SkillGapAnalysisResult {
  const role = getRoleBySlug(roleSlug) ?? CAREER_ROLES[0];
  const skillMap = getSkillScoreMap(profile);

  let weightedScore = 0;
  let totalWeight = 0;
  const strengths: string[] = [];
  const gaps: SkillGapItem[] = [];

  for (const req of role.requiredSkills) {
    totalWeight += req.weight;
    const { score, verified } = findUserSkillScore(skillMap, req.name);
    const ratio = Math.min(1, score / req.targetLevel);
    weightedScore += ratio * req.weight;
    const gapVal = Math.max(0, req.targetLevel - score);

    let priority: SkillGapItem["priority"] = "On Track";
    if (gapVal >= 45) priority = "Critical";
    else if (gapVal >= 25) priority = "High";
    else if (gapVal >= 10) priority = "Moderate";

    if (gapVal < 15) {
      strengths.push(`${req.name} (${score}/100${verified ? " verified" : ""})`);
    }

    gaps.push({
      skill: req.name,
      currentScore: score,
      requiredScore: req.targetLevel,
      gap: gapVal,
      priority,
      whyItMatters:
        gapVal >= 25
          ? `${req.name} carries weight ${req.weight}/10 for ${role.title} interviews and day-to-day shipping.`
          : `You are close to entry-level expectations in ${req.name}; a focused mini-project will solidify it.`,
      recommendedAction:
        gapVal >= 25
          ? `Complete a ${req.name} module (~${Math.ceil(gapVal / 6)} hrs) and verify via Skill Quiz.`
          : `Maintain momentum by applying ${req.name} inside your next portfolio build.`,
      verified,
    });
  }

  gaps.sort((a, b) => b.gap - a.gap);
  const readinessScore = Math.min(98, Math.max(12, Math.round((weightedScore / Math.max(1, totalWeight)) * 100)));
  const topGap = gaps[0];

  return {
    roleSlug: role.slug,
    roleTitle: role.title,
    readinessScore,
    strengths:
      strengths.length > 0
        ? strengths
        : [`Strong motivation (${profile.hoursPerWeek} hrs/week committed)`, `${profile.degree || "Academic"} problem-solving foundation`],
    gaps,
    narrativeSummary: `For ${role.title}, your current Role Readiness Score is ${readinessScore}/100. ${
      strengths.length > 0
        ? `You already bring solid capability in ${strengths.slice(0, 2).join(" and ")}.`
        : "You are starting fresh with clear room to build high-leverage core skills."
    } Your highest-priority gap is ${topGap.skill} (${topGap.currentScore} vs ${topGap.requiredScore} target).`,
    recommendedNextStep: `Focus the next ${Math.min(2, profile.timelineWeeks)} weeks on closing ${topGap.skill} (${topGap.gap}-point gap) and taking its adaptive quiz to verify progress.`,
    source: "template",
    personalisationInputs: [
      `Target Role: ${role.title}`,
      `Profile Skills: ${profile.skills.length} tracked (${profile.skills.filter((s) => s.verifiedScore !== undefined).length} quiz-verified)`,
      `Study Budget: ${profile.hoursPerWeek} hrs/wk`,
    ],
  };
}

export function fallbackGenerateRoadmap(
  profile: ProfileContext,
  roleSlug: string,
  options?: { weeks?: number; hoursPerWeek?: number }
): {
  title: string;
  summary: string;
  totalWeeks: number;
  hoursPerWeek: number;
  totalHours: number;
  phases: RoadmapPhaseDTO[];
  personalisationInputs: string[];
} {
  const role = getRoleBySlug(roleSlug) ?? CAREER_ROLES[0];
  const totalWeeks = options?.weeks ?? profile.timelineWeeks ?? 12;
  const hoursPerWeek = options?.hoursPerWeek ?? profile.hoursPerWeek ?? 10;
  const totalBudgetHours = totalWeeks * hoursPerWeek;

  const gapAnalysis = fallbackAnalyseSkillGap(profile, role.slug);
  const prioritizedSkills = gapAnalysis.gaps.map((g) => g.skill);
  const topSkill1 = prioritizedSkills[0] ?? role.requiredSkills[0].name;
  const topSkill2 = prioritizedSkills[1] ?? role.requiredSkills[1]?.name ?? topSkill1;
  const topSkill3 = prioritizedSkills[2] ?? role.requiredSkills[2]?.name ?? topSkill2;

  const p1End = Math.max(1, Math.floor(totalWeeks * 0.33));
  const p2End = Math.max(p1End + 1, Math.floor(totalWeeks * 0.7));

  const phaseDefs = [
    {
      order: 1,
      startWeek: 1,
      endWeek: p1End,
      weekRange: p1End === 1 ? "Week 1" : `Weeks 1–${p1End}`,
      title: `Close Core Foundations: ${topSkill1}`,
      focus: `Eliminate your highest-priority gap (${topSkill1}) with hands-on drills and conceptual clarity.`,
      checkpoint: `Score 75%+ on the ${topSkill1} adaptive skill quiz and push 2 practice exercises to GitHub.`,
      skillKeys: [topSkill1, topSkill2],
      taskTemplates: [
        {
          title: `Master ${topSkill1} Core Mechanics`,
          description: `Study official ${topSkill1} documentation, complete interactive exercises, and build concise cheat-sheet notes.`,
          weight: 0.14,
        },
        {
          title: `Hands-On ${topSkill1} Mini-Lab`,
          description: `Solve 5 realistic ${role.title} problems using ${topSkill1} and verify edge cases cleanly.`,
          weight: 0.12,
        },
        {
          title: `Verify Readiness with ${topSkill1} Quiz`,
          description: `Take the adaptive Skill Assessment in ${topSkill1} and review weak concepts until you cross 75%.`,
          weight: 0.07,
        },
      ],
    },
    {
      order: 2,
      startWeek: p1End + 1,
      endWeek: p2End,
      weekRange: p1End + 1 === p2End ? `Week ${p2End}` : `Weeks ${p1End + 1}–${p2End}`,
      title: `Applied Stack & Core Build: ${topSkill2} & ${topSkill3}`,
      focus: `Combine ${topSkill1}, ${topSkill2}, and ${topSkill3} into a realistic portfolio project tailored to ${role.title}.`,
      checkpoint: `Ship v1 of your flagship ${role.title} project with a clean README and architecture notes.`,
      skillKeys: [topSkill2, topSkill3],
      taskTemplates: [
        {
          title: `Deep Dive into ${topSkill2}`,
          description: `Bridge the ${topSkill2} skill gap by building focused modules and reviewing real-world patterns.`,
          weight: 0.14,
        },
        {
          title: `Integrate ${topSkill3} Workflows`,
          description: `Connect ${topSkill3} with ${topSkill1} in a production-style workflow used by working ${role.title}s.`,
          weight: 0.12,
        },
        {
          title: `Build & Deploy Flagship Portfolio Project`,
          description: `Pick an Intermediate project from the Projects hub, complete its milestones, and publish live + GitHub link.`,
          weight: 0.16,
        },
      ],
    },
    {
      order: 3,
      startWeek: p2End + 1,
      endWeek: totalWeeks,
      weekRange: p2End + 1 >= totalWeeks ? `Week ${totalWeeks}` : `Weeks ${p2End + 1}–${totalWeeks}`,
      title: `Portfolio Polish & ${role.title} Interview Sprint`,
      focus: `Translate your builds into recruiter-ready proof, pass mock interviews, and target applications.`,
      checkpoint: `Complete 3 AI mock interviews scoring 75+ and check off 100% of your ${role.title} resume checklist.`,
      skillKeys: [topSkill1, "Git & GitHub"],
      taskTemplates: [
        {
          title: `Polish Portfolio & Resume Impact Bullets`,
          description: `Quantify project metrics, add architecture diagrams, and complete the ${role.title} Portfolio Checklist.`,
          weight: 0.1,
        },
        {
          title: `Technical & Behavioral Mock Interviews`,
          description: `Run 3 role-specific mock interviews in Interview Prep focusing on ${topSkill1} and ${topSkill2}.`,
          weight: 0.1,
        },
        {
          title: `Final Readiness Audit & Applications`,
          description: `Re-run Skill Gap Analysis to confirm 80+ Role Readiness and submit 5 targeted applications.`,
          weight: 0.05,
        },
      ],
    },
  ];

  // Guarantee exact total hours fit <= totalBudgetHours and stay tightly aligned
  let runningHours = 0;
  const phases: RoadmapPhaseDTO[] = phaseDefs.map((p, pIdx) => {
    const span = Math.max(1, p.endWeek - p.startWeek + 1);
    const tasks = p.taskTemplates.map((t, tIdx) => {
      const isLast = pIdx === phaseDefs.length - 1 && tIdx === p.taskTemplates.length - 1;
      const rawHrs = Math.max(2, Math.round(totalBudgetHours * t.weight * 2) / 2);
      const hrs = isLast
        ? Math.max(2, Math.round((totalBudgetHours - runningHours) * 2) / 2)
        : Math.min(rawHrs, Math.max(2, totalBudgetHours - runningHours - 4));
      runningHours += hrs;
      const weekNum = Math.min(
        p.endWeek,
        p.startWeek + Math.floor((tIdx / p.taskTemplates.length) * span)
      );
      return {
        order: tIdx + 1,
        weekNumber: weekNum,
        title: t.title,
        description: t.description,
        estimatedHours: hrs,
        resources: getResourcesForSkill(p.skillKeys[tIdx % p.skillKeys.length]),
        completed: false,
      };
    });

    return {
      order: p.order,
      weekRange: p.weekRange,
      startWeek: p.startWeek,
      endWeek: p.endWeek,
      title: p.title,
      focus: p.focus,
      checkpoint: p.checkpoint,
      tasks,
    };
  });

  return {
    title: `${totalWeeks}-Week ${role.title} Mastery Roadmap`,
    summary: `Tailored for ${profile.name} (${profile.year || "Student"} ${profile.degree}) at ${hoursPerWeek} hrs/week (${totalBudgetHours} total hrs). Prioritizes closing ${topSkill1} and ${topSkill2} gaps while building portfolio proof.`,
    totalWeeks,
    hoursPerWeek,
    totalHours: runningHours,
    phases,
    personalisationInputs: [
      `Target Role: ${role.title}`,
      `Weekly Pace: ${hoursPerWeek} hrs/week × ${totalWeeks} weeks = ${totalBudgetHours} hrs`,
      `Top Skill Gaps: ${topSkill1}, ${topSkill2}`,
      `Current Readiness: ${gapAnalysis.readinessScore}/100`,
    ],
  };
}

export function fallbackReplanRoadmap(
  profile: ProfileContext,
  roleSlug: string,
  reason: string,
  completedTaskTitles: string[],
  newHoursPerWeek: number,
  newWeeks: number
): {
  title: string;
  summary: string;
  totalWeeks: number;
  hoursPerWeek: number;
  totalHours: number;
  phases: RoadmapPhaseDTO[];
  diffSummary: RoadmapDiff;
  personalisationInputs: string[];
} {
  const base = fallbackGenerateRoadmap(profile, roleSlug, {
    weeks: newWeeks,
    hoursPerWeek: newHoursPerWeek,
  });

  const completedSet = new Set(completedTaskTitles.map((t) => t.toLowerCase()));
  const adjustedTasks: string[] = [];
  const addedTasks: string[] = [];

  const phases = base.phases.map((phase) => ({
    ...phase,
    tasks: phase.tasks.map((task) => {
      const alreadyDone = completedSet.has(task.title.toLowerCase());
      if (!alreadyDone) {
        adjustedTasks.push(`${task.title} (${task.estimatedHours}h)`);
      }
      return {
        ...task,
        completed: alreadyDone,
      };
    }),
  }));

  if (reason.toLowerCase().includes("behind") || reason.toLowerCase().includes("less time")) {
    const catchupTitle = "Focused High-Leverage Sprint (Trimmed Scope)";
    addedTasks.push(catchupTitle);
    phases[0].tasks.unshift({
      order: 0,
      weekNumber: 1,
      title: catchupTitle,
      description: `Consolidate key concepts from missed weeks into one high-impact 2-hour review session so you stay on track at ${newHoursPerWeek} hrs/week.`,
      estimatedHours: 2,
      resources: getResourcesForSkill(phases[0].title),
      completed: false,
    });
  }

  const totalHours = phases.reduce(
    (sum, ph) => sum + ph.tasks.reduce((s, t) => s + t.estimatedHours, 0),
    0
  );

  return {
    ...base,
    totalHours,
    phases,
    diffSummary: {
      reason,
      addedTasks: addedTasks.length ? addedTasks : ["Re-weighted remaining milestones to match new pace"],
      adjustedTasks: adjustedTasks.slice(0, 4),
      removedOrMerged:
        newHoursPerWeek < profile.hoursPerWeek
          ? ["Compressed optional stretch readings to protect core project hours"]
          : ["Preserved all core projects and expanded mock interview practice"],
      newWeeklyHours: newHoursPerWeek,
      newTotalWeeks: newWeeks,
    },
  };
}

export function fallbackGenerateQuiz(skillArea: string): {
  questions: QuizQuestion[];
  source: "template";
} {
  const matchedArea = findStaticQuizArea(skillArea);
  const bank = STATIC_QUIZ_BANK[matchedArea] ?? STATIC_QUIZ_BANK["Python"];
  // Duplicate with slight re-ordering or return 6-8 questions
  const extra = Object.values(STATIC_QUIZ_BANK)
    .flat()
    .filter((q) => !bank.some((b) => b.id === q.id))
    .slice(0, 2);
  return {
    questions: [...bank, ...extra],
    source: "template",
  };
}

export function fallbackRecommendProjects(profile: ProfileContext, roleSlug: string) {
  const roleProjects = CURATED_PROJECTS.filter((p) => p.roleSlug === roleSlug);
  const pool = roleProjects.length > 0 ? roleProjects : CURATED_PROJECTS.slice(0, 6);
  const userSkillNames = new Set(profile.skills.map((s) => s.name.toLowerCase()));

  return pool.map((p) => {
    const matching = p.skills.filter((s) => userSkillNames.has(s.toLowerCase()));
    const learning = p.skills.filter((s) => !userSkillNames.has(s.toLowerCase()));
    const whyItFits =
      matching.length > 0
        ? `Leverages your existing ${matching.join(", ")} skills while helping you practice ${learning.join(", ") || "real-world architecture"} within ~${p.estimatedHours} hrs.`
        : `Great structured build to gain hands-on ${p.skills.slice(0, 2).join(" & ")} proof in ~${p.estimatedHours} hrs.`;
    return {
      ...p,
      whyItFits,
    };
  });
}

export function fallbackEvaluateInterview(
  roleSlug: string,
  question: string,
  userAnswer: string
): InterviewEvaluation {
  const role = getRoleBySlug(roleSlug) ?? CAREER_ROLES[0];
  const wordCount = userAnswer.trim().split(/\s+/).filter(Boolean).length;
  const hasExample = /example|project|built|when|because|result|tradeoff|metric|index|cache/i.test(userAnswer);
  const hasStructure = wordCount >= 35;

  let score = 48;
  if (wordCount >= 20) score += 14;
  if (wordCount >= 45) score += 12;
  if (hasExample) score += 14;
  if (userAnswer.length > 260) score += 6;
  score = Math.min(94, Math.max(25, score));

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (hasStructure) strengths.push("Clear explanation length with enough detail for an interviewer to follow your reasoning.");
  else strengths.push("Concise attempt addressing the core prompt directly.");

  if (hasExample) strengths.push("Good use of concrete technical reasoning or real-world context.");
  else improvements.push("Anchor your explanation with a concrete project example or measurable tradeoff.");

  if (wordCount < 35) {
    improvements.push("Expand on WHY this approach works, edge cases, and what alternatives you considered.");
  } else {
    improvements.push(`Tie your answer explicitly back to production constraints relevant to a ${role.title} role.`);
  }

  return {
    score,
    strengths,
    improvements,
    modelAnswer: `A strong ${role.title} response directly defines the core concept first, explains the underlying mechanism or tradeoff (e.g., latency vs consistency, bias vs variance, or security vs UX), and closes with a concrete example from a project you built and how you validated it.`,
    source: "template",
  };
}

export function fallbackDailyFocus(
  profile: ProfileContext,
  nextTask?: { title: string; estimatedHours: number; weekNumber: number } | null,
  readinessScore = 45
): DailyFocusResult {
  const role = getRoleBySlug(profile.targetRoleSlug);
  const roleTitle = role?.title ?? "your target tech role";

  const headline = nextTask
    ? `Week ${nextTask.weekNumber} Priority`
    : readinessScore < 55
    ? "Verify & Close Core Skill Gap"
    : "Ship Portfolio Proof";

  const actionTitle = nextTask
    ? nextTask.title
    : role
    ? `Take the ${role.requiredSkills[0]?.name ?? "Python"} Adaptive Skill Quiz`
    : "Choose your primary target career path";

  const reason = nextTask
    ? `Completing this ${nextTask.estimatedHours}h milestone moves your ${roleTitle} roadmap forward and keeps your ${profile.streakDays}-day streak alive.`
    : `At ${readinessScore}/100 readiness with ${profile.hoursPerWeek} hrs/week available, verifying your core skill baseline gives the most accurate next steps.`;

  const targetUrl = nextTask ? "/roadmap" : role ? "/skills" : "/careers";

  let status = "Building Momentum";
  let honestAssessment = `You are at ${readinessScore}/100 readiness for ${roleTitle}.`;
  let fastestRoute = `Focus strictly on 2 core skill gaps + 1 deployed portfolio project before applying.`;

  if (readinessScore < 40) {
    status = "Early Foundation Stage";
    honestAssessment = `Honestly, at ${readinessScore}/100 readiness you are still ~${Math.max(8, profile.timelineWeeks)} weeks away from passing entry-level ${roleTitle} technical screens. Skipping straight to applications now will lead to silent rejections.`;
    fastestRoute = `Lock in ${role?.requiredSkills[0]?.name ?? "your top skill"} first, pass the Skill Quiz at 75%+, then build one standout project with a live demo.`;
  } else if (readinessScore < 72) {
    status = "Closing the Hiring Gap";
    honestAssessment = `You have solid fundamentals (${readinessScore}/100) for ${roleTitle}, but interviewers look for deployed proof and fluent explanations under pressure.`;
    fastestRoute = `Finish your active portfolio project with measurable metrics and run 3 AI mock interviews on your weakest topics.`;
  } else {
    status = "Internship & Entry-Level Ready";
    honestAssessment = `At ${readinessScore}/100 readiness, your core skills match junior ${roleTitle} expectations. Your biggest leverage now is interview fluency and consistent applications.`;
    fastestRoute = `Complete the Resume Checklist, practice daily mock interviews, and ship 5 tailored applications per week.`;
  }

  return {
    headline,
    actionTitle,
    reason,
    estimatedMinutes: nextTask ? Math.min(90, Math.round(nextTask.estimatedHours * 30)) : 30,
    targetUrl,
    realityCheck: {
      status,
      honestAssessment,
      fastestRoute,
      weeksToJobReady: Math.max(2, Math.round(((100 - readinessScore) / 100) * profile.timelineWeeks)),
    },
    source: "template",
    personalisationInputs: [
      `Target Role: ${roleTitle}`,
      `Readiness Score: ${readinessScore}/100`,
      `Weekly Commitment: ${profile.hoursPerWeek} hrs/week`,
    ],
  };
}

export function fallbackMentorChat(
  profile: ProfileContext,
  message: string,
  readinessScore: number,
  nextTaskTitle?: string
): { reply: string; suggestedActions: MentorAction[]; source: "template" } {
  const role = getRoleBySlug(profile.targetRoleSlug);
  const roleTitle = role?.title ?? "Technology Career";
  const lower = message.toLowerCase();

  if (lower.includes("ready") || lower.includes("internship") || lower.includes("job")) {
    return {
      reply: `Looking at your profile (${profile.name}, targeting **${roleTitle}** with **${readinessScore}/100 readiness** and **${profile.hoursPerWeek} hrs/week**), ${
        readinessScore >= 70
          ? "you are in a strong position to start applying for internships and junior roles while doing mock interviews!"
          : `you're making solid progress, though you'll feel much more confident after raising readiness from ${readinessScore}% to 70%+ and shipping one complete project.`
      } Your best immediate move is: **${nextTaskTitle ?? "complete your next roadmap task"}**.`,
      suggestedActions: [
        { type: "open_page", label: "View Gap Analysis", payload: { href: "/gap-analysis" } },
        { type: "open_page", label: "Practice Mock Interview", payload: { href: "/interview-prep" } },
      ],
      source: "template",
    };
  }

  if (lower.includes("week") || lower.includes("next") || lower.includes("do") || lower.includes("focus")) {
    return {
      reply: `For your **${profile.hoursPerWeek} hrs/week** schedule targeting **${roleTitle}**, prioritize **${nextTaskTitle ?? "your highest-priority skill gap"}** first. Break it into 3 focused 90-minute sessions and finish with a 10-minute self-quiz so the concept sticks.`,
      suggestedActions: [
        { type: "open_page", label: "Open My Roadmap", payload: { href: "/roadmap" } },
        {
          type: "add_task",
          label: "Add 2h Revision Task",
          payload: {
            title: `Focused ${role?.requiredSkills[0]?.name ?? "Core Skill"} Practice Sprint`,
            description: "Added from AI Career Mentor recommendation.",
            estimatedHours: 2,
          },
        },
      ],
      source: "template",
    };
  }

  if (lower.includes("behind") || lower.includes("time") || lower.includes("replan") || lower.includes("busy")) {
    return {
      reply: `Totally normal—consistency beats intensity. Since you're balancing ${profile.year || "studies"} and ${profile.hoursPerWeek} hrs/week, we can compress your remaining weeks to protect core projects and drop optional extras.`,
      suggestedActions: [
        { type: "replan_roadmap", label: "Re-plan Roadmap Now", payload: { reason: "Adjusted schedule via AI Mentor" } },
      ],
      source: "template",
    };
  }

  return {
    reply: `Great question, ${profile.name}! Given your **${roleTitle}** goal (${readinessScore}/100 readiness) and background in ${
      profile.skills.slice(0, 3).map((s) => s.name).join(", ") || "getting started"
    }, focus on connecting concepts directly to buildable projects. Want me to add a targeted practice task to your roadmap or check your skill gaps?`,
    suggestedActions: [
      {
        type: "add_task",
        label: "Add Practice Task to Roadmap",
        payload: {
          title: `Mentor Sprint: ${message.slice(0, 42)}`,
          description: `Practice session inspired by your question: "${message.slice(0, 120)}"`,
          estimatedHours: 2,
        },
      },
      { type: "open_page", label: "Open Skill Quiz", payload: { href: "/skills" } },
    ],
    source: "template",
  };
}
