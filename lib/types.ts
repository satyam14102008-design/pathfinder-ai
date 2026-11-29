export type SkillLevel = "Beginner" | "Intermediate" | "Advanced";

export interface UserSkill {
  name: string;
  level: SkillLevel;
  verifiedScore?: number;
}

export interface RequiredSkill {
  name: string;
  weight: number; // 1-10 importance
  targetLevel: number; // 0-100 required mastery
  category: string;
}

export interface InterviewTopic {
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard";
  sampleQuestions: string[];
}

export interface CareerRoleDTO {
  slug: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  salaryIndia: string;
  salaryGlobal: string;
  demandLevel: string;
  difficulty: string;
  typicalDay: string;
  growthOutlook: string;
  requiredSkills: RequiredSkill[];
  interviewTopics: InterviewTopic[];
  behavioralQuestions: string[];
  resumeChecklist: string[];
}

export interface CareerRecommendation {
  slug: string;
  title: string;
  matchPercentage: number;
  whyItFits: string;
  missingCoreSkills: string[];
  estimatedWeeksToReady: number;
}

export interface NotSureGuidance {
  recommendedPaths: string[];
  nextStep: string;
  recommendedSkills: string[];
  suggestedAction: string;
}

export interface CareerRecommendationsResult {
  recommendations: CareerRecommendation[];
  notSureGuidance?: NotSureGuidance;
  source: "ai" | "template";
  personalisationInputs: string[];
}

export interface SkillGapItem {
  skill: string;
  currentScore: number;
  requiredScore: number;
  gap: number;
  priority: "Critical" | "High" | "Moderate" | "On Track";
  whyItMatters: string;
  recommendedAction: string;
  verified: boolean;
}

export interface SkillGapAnalysisResult {
  roleSlug: string;
  roleTitle: string;
  readinessScore: number;
  strengths: string[];
  gaps: SkillGapItem[];
  narrativeSummary: string;
  recommendedNextStep: string;
  source: "ai" | "template";
  personalisationInputs: string[];
}

export interface LearningResource {
  title: string;
  url: string;
  type: "Docs" | "Course" | "Interactive" | "Video" | "Guide";
}

export interface RoadmapTaskDTO {
  id?: string;
  order: number;
  weekNumber: number;
  title: string;
  description: string;
  estimatedHours: number;
  resources: LearningResource[];
  completed?: boolean;
  completedAt?: string | null;
}

export interface RoadmapPhaseDTO {
  id?: string;
  order: number;
  weekRange: string;
  startWeek: number;
  endWeek: number;
  title: string;
  focus: string;
  checkpoint: string;
  tasks: RoadmapTaskDTO[];
}

export interface RoadmapDiff {
  reason: string;
  addedTasks: string[];
  adjustedTasks: string[];
  removedOrMerged: string[];
  newWeeklyHours: number;
  newTotalWeeks: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topic: string;
}

export interface InterviewEvaluation {
  score: number;
  strengths: string[];
  improvements: string[];
  modelAnswer: string;
  source: "ai" | "template";
}

export interface MentorAction {
  type: "add_task" | "replan_roadmap" | "open_page";
  label: string;
  payload: Record<string, unknown>;
}

export interface DailyFocusResult {
  headline: string;
  actionTitle: string;
  reason: string;
  estimatedMinutes: number;
  targetUrl: string;
  realityCheck: {
    status: string;
    honestAssessment: string;
    fastestRoute: string;
    weeksToJobReady: number;
  };
  source: "ai" | "template";
  personalisationInputs: string[];
}

export interface ProfileContext {
  userId: string;
  name: string;
  degree: string;
  year: string;
  college: string;
  interests: string[];
  skills: UserSkill[];
  targetRoleSlug: string;
  hoursPerWeek: number;
  timelineWeeks: number;
  streakDays: number;
  totalHoursLogged: number;
  xpPoints: number;
  badges: string[];
}
