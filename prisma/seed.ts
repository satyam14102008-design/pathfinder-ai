import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { CAREER_ROLES } from "../lib/data/careers";
import { CURATED_PROJECTS } from "../lib/data/projects";
import { fallbackGenerateRoadmap } from "../lib/ai/fallback";
import { ProfileContext } from "../lib/types";

const prisma = new PrismaClient();

function daysAgoDate(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

function daysAgoKey(days: number): string {
  return daysAgoDate(days).toISOString().slice(0, 10);
}

async function main() {
  console.log("Seeding PathFinder AI database...");

  // 1. Seed Career Roles
  for (const role of CAREER_ROLES) {
    await prisma.careerRole.upsert({
      where: { slug: role.slug },
      update: {
        title: role.title,
        category: role.category,
        tagline: role.tagline,
        description: role.description,
        salaryIndia: role.salaryIndia,
        salaryGlobal: role.salaryGlobal,
        demandLevel: role.demandLevel,
        difficulty: role.difficulty,
        typicalDay: role.typicalDay,
        growthOutlook: role.growthOutlook,
        requiredSkills: JSON.stringify(role.requiredSkills),
        interviewTopics: JSON.stringify(role.interviewTopics),
        behavioralQuestions: JSON.stringify(role.behavioralQuestions),
        resumeChecklist: JSON.stringify(role.resumeChecklist),
      },
      create: {
        slug: role.slug,
        title: role.title,
        category: role.category,
        tagline: role.tagline,
        description: role.description,
        salaryIndia: role.salaryIndia,
        salaryGlobal: role.salaryGlobal,
        demandLevel: role.demandLevel,
        difficulty: role.difficulty,
        typicalDay: role.typicalDay,
        growthOutlook: role.growthOutlook,
        requiredSkills: JSON.stringify(role.requiredSkills),
        interviewTopics: JSON.stringify(role.interviewTopics),
        behavioralQuestions: JSON.stringify(role.behavioralQuestions),
        resumeChecklist: JSON.stringify(role.resumeChecklist),
      },
    });
  }

  // 2. Seed Curated Projects
  for (const proj of CURATED_PROJECTS) {
    await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {
        roleSlug: proj.roleSlug,
        title: proj.title,
        description: proj.description,
        difficulty: proj.difficulty,
        estimatedHours: proj.estimatedHours,
        skills: JSON.stringify(proj.skills),
        portfolioImpact: proj.portfolioImpact,
        techStack: JSON.stringify(proj.techStack),
        features: JSON.stringify(proj.features),
        milestones: JSON.stringify(proj.milestones),
      },
      create: {
        slug: proj.slug,
        roleSlug: proj.roleSlug,
        title: proj.title,
        description: proj.description,
        difficulty: proj.difficulty,
        estimatedHours: proj.estimatedHours,
        skills: JSON.stringify(proj.skills),
        portfolioImpact: proj.portfolioImpact,
        techStack: JSON.stringify(proj.techStack),
        features: JSON.stringify(proj.features),
        milestones: JSON.stringify(proj.milestones),
      },
    });
  }

  // 3. Seed 3 Demo Personas
  const demoPasswordHash = await bcrypt.hash("demo1234", 10);

  const personas = [
    {
      email: "aarav@demo.pathfinder.ai",
      name: "Aarav Sharma",
      demoPersona: "ai-student",
      degree: "B.Tech Computer Science",
      year: "2nd Year",
      college: "VIT Vellore",
      interests: ["AI & Machine Learning", "Data & Analytics", "Web Development"],
      skills: [
        { name: "Python", level: "Intermediate" as const, verifiedScore: 82 },
        { name: "Pandas & NumPy", level: "Intermediate" as const, verifiedScore: 74 },
        { name: "Machine Learning", level: "Intermediate" as const, verifiedScore: 68 },
        { name: "Statistics & Probability", level: "Beginner" as const },
        { name: "SQL & Databases", level: "Beginner" as const, verifiedScore: 60 },
        { name: "Git & GitHub", level: "Intermediate" as const },
      ],
      targetRoleSlug: "ai-ml-engineer",
      hoursPerWeek: 12,
      timelineWeeks: 12,
      streakDays: 6,
      totalHoursLogged: 21.5,
      xpPoints: 420,
      badges: ["First Task Done", "Quiz Taker", "5-Day Streak", "Project Builder"],
      completedTaskCount: 3,
      activeProjectSlug: "ai-resume-job-matcher",
    },
    {
      email: "priya@demo.pathfinder.ai",
      name: "Priya Nair",
      demoPersona: "web-beginner",
      degree: "BCA (Computer Applications)",
      year: "1st Year",
      college: "Christ University",
      interests: ["Web Development", "UI/UX Design"],
      skills: [
        { name: "HTML & CSS", level: "Intermediate" as const, verifiedScore: 75 },
        { name: "JavaScript", level: "Beginner" as const, verifiedScore: 52 },
        { name: "Git & GitHub", level: "Beginner" as const },
      ],
      targetRoleSlug: "full-stack-developer",
      hoursPerWeek: 8,
      timelineWeeks: 16,
      streakDays: 3,
      totalHoursLogged: 11,
      xpPoints: 210,
      badges: ["First Task Done", "Quiz Taker"],
      completedTaskCount: 2,
      activeProjectSlug: "developer-snippet-vault",
    },
    {
      email: "rohan@demo.pathfinder.ai",
      name: "Rohan Verma",
      demoPersona: "career-switcher",
      degree: "B.Com (Transitioning to Tech)",
      year: "Graduate",
      college: "Delhi University",
      interests: ["Data & Analytics", "Cloud & DevOps", "QA & Automation"],
      skills: [
        { name: "SQL & Databases", level: "Intermediate" as const, verifiedScore: 80 },
        { name: "Data Visualization", level: "Intermediate" as const },
        { name: "Python", level: "Beginner" as const },
      ],
      targetRoleSlug: "not-sure",
      hoursPerWeek: 15,
      timelineWeeks: 10,
      streakDays: 2,
      totalHoursLogged: 8.5,
      xpPoints: 150,
      badges: ["Quiz Taker"],
      completedTaskCount: 1,
      activeProjectSlug: "ecommerce-funnel-sql-dashboard",
    },
  ];

  for (const p of personas) {
    const existing = await prisma.user.findUnique({ where: { email: p.email } });
    if (existing) {
      await prisma.user.delete({ where: { id: existing.id } });
    }

    const user = await prisma.user.create({
      data: {
        email: p.email,
        passwordHash: demoPasswordHash,
        name: p.name,
        isDemo: true,
        demoPersona: p.demoPersona,
        profile: {
          create: {
            degree: p.degree,
            year: p.year,
            college: p.college,
            interests: JSON.stringify(p.interests),
            skills: JSON.stringify(p.skills),
            targetRoleSlug: p.targetRoleSlug,
            hoursPerWeek: p.hoursPerWeek,
            timelineWeeks: p.timelineWeeks,
            onboardingCompleted: true,
            streakDays: p.streakDays,
            totalHoursLogged: p.totalHoursLogged,
            xpPoints: p.xpPoints,
            badges: JSON.stringify(p.badges),
            resumeChecklist: JSON.stringify({ "0": true }),
          },
        },
      },
    });

    const profileCtx: ProfileContext = {
      userId: user.id,
      name: p.name,
      degree: p.degree,
      year: p.year,
      college: p.college,
      interests: p.interests,
      skills: p.skills,
      targetRoleSlug: p.targetRoleSlug,
      hoursPerWeek: p.hoursPerWeek,
      timelineWeeks: p.timelineWeeks,
      streakDays: p.streakDays,
      totalHoursLogged: p.totalHoursLogged,
      xpPoints: p.xpPoints,
      badges: p.badges,
    };

    const roadmapRole = p.targetRoleSlug === "not-sure" ? "data-analyst" : p.targetRoleSlug;
    const roadmapPlan = fallbackGenerateRoadmap(profileCtx, roadmapRole);

    let completedLeft = p.completedTaskCount;
    await prisma.roadmap.create({
      data: {
        userId: user.id,
        targetRoleSlug: roadmapRole,
        title: roadmapPlan.title,
        totalWeeks: roadmapPlan.totalWeeks,
        hoursPerWeek: roadmapPlan.hoursPerWeek,
        totalHours: roadmapPlan.totalHours,
        summary: roadmapPlan.summary,
        source: "template",
        personalisationInputs: JSON.stringify(roadmapPlan.personalisationInputs),
        isActive: true,
        phases: {
          create: roadmapPlan.phases.map((phase) => ({
            order: phase.order,
            weekRange: phase.weekRange,
            startWeek: phase.startWeek,
            endWeek: phase.endWeek,
            title: phase.title,
            focus: phase.focus,
            checkpoint: phase.checkpoint,
            tasks: {
              create: phase.tasks.map((task) => {
                const isDone = completedLeft > 0;
                if (isDone) completedLeft -= 1;
                return {
                  order: task.order,
                  weekNumber: task.weekNumber,
                  title: task.title,
                  description: task.description,
                  estimatedHours: task.estimatedHours,
                  resources: JSON.stringify(task.resources),
                  completed: isDone,
                  completedAt: isDone ? daysAgoDate(completedLeft + 1) : null,
                };
              }),
            },
          })),
        },
      },
    });

    // Seed quiz attempts
    await prisma.quizAttempt.create({
      data: {
        userId: user.id,
        skillArea: p.skills[0].name,
        score: 6,
        maxScore: 8,
        percentage: p.skills[0].verifiedScore ?? 75,
        difficultyReached: "Hard",
        answers: JSON.stringify([]),
        strengths: JSON.stringify(["Core syntax & complexity", "Practical debugging"]),
        weaknesses: JSON.stringify(["Edge-case concurrency & scaling"]),
        source: "template",
        createdAt: daysAgoDate(3),
      },
    });

    // Seed active project
    const proj = await prisma.project.findUnique({ where: { slug: p.activeProjectSlug } });
    if (proj) {
      await prisma.userProject.create({
        data: {
          userId: user.id,
          projectId: proj.id,
          status: "in_progress",
          completedMilestones: JSON.stringify([0, 1]),
          whyItFits: `Directly reinforces ${p.skills[0].name} while closing core portfolio gaps.`,
          startedAt: daysAgoDate(4),
        },
      });
    }

    // Seed mock interview session for Aarav & Priya
    if (p.demoPersona !== "career-switcher") {
      await prisma.mockInterviewSession.create({
        data: {
          userId: user.id,
          roleSlug: roadmapRole,
          topic: "Core Engineering Tradeoffs",
          question:
            roadmapRole === "ai-ml-engineer"
              ? "Explain the bias-variance tradeoff with a real training scenario."
              : "Compare Server Components and Client Components in Next.js App Router.",
          userAnswer:
            roadmapRole === "ai-ml-engineer"
              ? "High bias causes underfitting when a model is too simple to capture patterns, while high variance causes overfitting on training noise. In my project, I used cross-validation and L2 regularization to balance them."
              : "Server Components render on the server without shipping JS to the client and can query the DB directly, whereas Client Components enable interactive hooks like useState and event listeners.",
          score: 84,
          strengths: JSON.stringify([
            "Accurate core definition with clear contrast",
            "Mentioned practical application/mitigation",
          ]),
          improvements: JSON.stringify([
            "Include a concrete metric example showing how you verified the improvement",
          ]),
          modelAnswer:
            "Great foundation! To push from 84 to 95+, mention how you diagnose the issue quantitatively (e.g., training vs validation loss curves or bundle size measurements).",
          source: "template",
          createdAt: daysAgoDate(2),
        },
      });
    }

    // Seed 7 days of activity logs for rich dashboard charts
    const activityEntries = [
      { daysAgo: 6, type: "onboarding_completed", title: "Completed onboarding & career profile", hours: 0.5, xp: 40 },
      { daysAgo: 5, type: "task_completed", title: `Completed foundational study block`, hours: 3.0, xp: 60 },
      { daysAgo: 4, type: "project_started", title: `Started portfolio project`, hours: 2.5, xp: 50 },
      { daysAgo: 3, type: "quiz_completed", title: `Scored ${p.skills[0].verifiedScore ?? 75}% on ${p.skills[0].name} Skill Quiz`, hours: 1.0, xp: 75 },
      { daysAgo: 2, type: "interview_practiced", title: "Completed AI Mock Interview (84/100)", hours: 1.5, xp: 65 },
      { daysAgo: 1, type: "task_completed", title: "Finished hands-on practice lab", hours: 3.5, xp: 70 },
      { daysAgo: 0, type: "task_completed", title: "Logged study session", hours: 2.0, xp: 40 },
    ];

    for (const act of activityEntries) {
      await prisma.activityLog.create({
        data: {
          userId: user.id,
          type: act.type,
          title: act.title,
          hoursLogged: act.hours,
          xpEarned: act.xp,
          dateKey: daysAgoKey(act.daysAgo),
          createdAt: daysAgoDate(act.daysAgo),
        },
      });
    }

    // Seed initial mentor welcome message
    await prisma.mentorMessage.create({
      data: {
        userId: user.id,
        role: "assistant",
        content: `Hey ${p.name.split(" ")[0]}! I'm your PathFinder AI Career Mentor. I've synced with your ${p.hoursPerWeek} hrs/week schedule and your ${
          p.targetRoleSlug === "not-sure" ? "career exploration" : roadmapRole.replace(/-/g, " ")
        } plan. Ask me anything—from explaining tough concepts to adjusting your roadmap!`,
        actions: JSON.stringify([
          { type: "open_page", label: "Check Today's Gap Analysis", payload: { href: "/gap-analysis" } },
        ]),
        source: "template",
      },
    });
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
