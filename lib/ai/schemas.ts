import { z } from "zod";

export const CareerRecommendationsSchema = z.object({
  recommendations: z
    .array(
      z.object({
        slug: z.string(),
        title: z.string(),
        matchPercentage: z.number().min(10).max(99),
        whyItFits: z.string(),
        missingCoreSkills: z.array(z.string()).max(5),
        estimatedWeeksToReady: z.number().min(2).max(52),
      })
    )
    .min(3)
    .max(6),
  notSureGuidance: z
    .object({
      recommendedPaths: z.array(z.string()).min(2).max(4),
      nextStep: z.string(),
      recommendedSkills: z.array(z.string()).min(3).max(6),
      suggestedAction: z.string(),
    })
    .nullable()
    .optional(),
});

export const SkillGapSchema = z.object({
  readinessScore: z.number().min(0).max(100),
  strengths: z.array(z.string()),
  gaps: z.array(
    z.object({
      skill: z.string(),
      currentScore: z.number().min(0).max(100),
      requiredScore: z.number().min(0).max(100),
      gap: z.number().min(0).max(100),
      priority: z.enum(["Critical", "High", "Moderate", "On Track"]),
      whyItMatters: z.string(),
      recommendedAction: z.string(),
      verified: z.boolean(),
    })
  ),
  narrativeSummary: z.string(),
  recommendedNextStep: z.string(),
});

export const RoadmapSchema = z.object({
  title: z.string(),
  summary: z.string(),
  phases: z
    .array(
      z.object({
        order: z.number(),
        weekRange: z.string(),
        startWeek: z.number(),
        endWeek: z.number(),
        title: z.string(),
        focus: z.string(),
        checkpoint: z.string(),
        tasks: z
          .array(
            z.object({
              order: z.number(),
              weekNumber: z.number(),
              title: z.string(),
              description: z.string(),
              estimatedHours: z.number().min(1).max(20),
              skillFocus: z.string(),
            })
          )
          .min(2),
      })
    )
    .min(2),
});

export const ReplanRoadmapSchema = RoadmapSchema.extend({
  diffSummary: z.object({
    reason: z.string(),
    addedTasks: z.array(z.string()),
    adjustedTasks: z.array(z.string()),
    removedOrMerged: z.array(z.string()),
  }),
});

export const QuizQuestionsSchema = z.object({
  questions: z
    .array(
      z.object({
        id: z.string(),
        question: z.string(),
        options: z.array(z.string()).length(4),
        correctIndex: z.number().int().min(0).max(3),
        explanation: z.string(),
        difficulty: z.enum(["Easy", "Medium", "Hard"]),
        topic: z.string(),
      })
    )
    .min(5)
    .max(12),
});

export const ProjectIdeasSchema = z.object({
  projects: z
    .array(
      z.object({
        title: z.string(),
        description: z.string(),
        difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
        estimatedHours: z.number().min(4).max(40),
        skills: z.array(z.string()),
        portfolioImpact: z.enum(["Foundational", "High", "Standout"]),
        techStack: z.array(z.string()),
        features: z.array(z.string()).min(3),
        milestones: z.array(z.string()).min(3),
        whyItFits: z.string(),
      })
    )
    .min(2)
    .max(4),
});

export const InterviewQuestionsSchema = z.object({
  technicalQuestions: z
    .array(
      z.object({
        topic: z.string(),
        difficulty: z.enum(["Easy", "Medium", "Hard"]),
        question: z.string(),
        whyAskedForYou: z.string(),
        keyPoints: z.array(z.string()),
      })
    )
    .min(4)
    .max(8),
  behavioralQuestions: z.array(
    z.object({
      question: z.string(),
      starTip: z.string(),
    })
  ),
});

export const InterviewEvalSchema = z.object({
  score: z.number().min(0).max(100),
  strengths: z.array(z.string()).min(1),
  improvements: z.array(z.string()).min(1),
  modelAnswer: z.string(),
});

export const MentorReplySchema = z.object({
  reply: z.string(),
  suggestedActions: z
    .array(
      z.object({
        type: z.enum(["add_task", "replan_roadmap", "open_page"]),
        label: z.string(),
        payload: z.record(z.unknown()),
      })
    )
    .max(3),
});

export const DailyFocusSchema = z.object({
  headline: z.string(),
  actionTitle: z.string(),
  reason: z.string(),
  estimatedMinutes: z.number().min(15).max(180),
  targetUrl: z.string(),
  realityCheck: z.object({
    status: z.string(),
    honestAssessment: z.string(),
    fastestRoute: z.string(),
    weeksToJobReady: z.number().min(1).max(52),
  }),
});
