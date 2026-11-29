"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  FolderGit2,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ReadinessRing } from "@/components/shared/readiness-ring";
import { AiLoader } from "@/components/shared/ai-loader";
import { AiSourceBadge } from "@/components/shared/ai-source-badge";
import { HowAiPersonalised } from "@/components/shared/how-ai-personalised";
import { useApp } from "@/components/providers/app-providers";
import { DailyFocusResult, ProfileContext } from "@/lib/types";
import { formatRelativeDate } from "@/lib/utils";

interface DashboardPayload {
  profile: ProfileContext;
  targetRole: { slug: string; title: string; isExploring: boolean };
  readinessScore: number;
  focus: DailyFocusResult;
  stats: {
    tasksCompleted: number;
    totalTasks: number;
    projectsCompleted: number;
    quizzesTaken: number;
    streakDays: number;
    totalHoursLogged: number;
    xpPoints: number;
  };
  weeklyHoursChart: Array<{ day: string; hours: number; target: number }>;
  heatmap: Array<{ date: string; label: string; hours: number }>;
  skillGrowth: Array<{ label: string; score: number }>;
  upcomingTasks: Array<{
    id: string;
    title: string;
    estimatedHours: number;
    weekNumber: number;
    completed: boolean;
  }>;
  activeProject: {
    id: string;
    title: string;
    status: string;
    difficulty: string;
    milestones: string[];
    completedMilestones: number[];
  } | null;
  badges: string[];
  recentActivity: Array<{
    id: string;
    title: string;
    xpEarned: number;
    createdAt: string;
  }>;
  weeklyReport: { headline: string; summary: string };
}

export function DashboardView() {
  const { toast } = useApp();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [togglingTask, setTogglingTask] = useState<string | null>(null);
  const [showRealityCheck, setShowRealityCheck] = useState(false);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load dashboard");
      const json = await res.json();
      setData(json);
      setError("");
    } catch {
      setError("Could not load your dashboard metrics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleCompleteTask = async (taskId: string) => {
    setTogglingTask(taskId);
    try {
      const res = await fetch("/api/roadmap", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, completed: true }),
      });
      if (res.ok) {
        confetti({ particleCount: 55, spread: 60, origin: { y: 0.7 } });
        toast({
          title: "Task completed! +30 XP",
          description: "Your readiness and roadmap progress just updated.",
        });
        await loadDashboard();
      }
    } finally {
      setTogglingTask(null);
    }
  };

  if (loading) {
    return (
      <AiLoader
        messages={[
          "Calculating live Role Readiness Score…",
          "Syncing your streak, projects, and roadmap milestones…",
          "Generating Today's AI Focus…",
        ]}
      />
    );
  }

  if (error || !data) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-destructive">{error}</p>
        <Button className="mt-4" onClick={loadDashboard}>
          Retry
        </Button>
      </Card>
    );
  }

  const roadmapPct =
    data.stats.totalTasks > 0
      ? Math.round((data.stats.tasksCompleted / data.stats.totalTasks) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Greeting & Reality Check Trigger */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
              Welcome back, {data.profile.name.split(" ")[0]}
            </h1>
            <Badge variant="amber" className="gap-1">
              <Flame className="h-3.5 w-3.5" />
              {data.stats.streakDays}d streak
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Target Path:{" "}
            <span className="font-semibold text-foreground">{data.targetRole.title}</span> •{" "}
            {data.profile.hoursPerWeek} hrs/week • {data.stats.xpPoints} XP
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant={showRealityCheck ? "default" : "outline"}
            onClick={() => setShowRealityCheck((v) => !v)}
          >
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Reality Check
          </Button>
          <Link href="/roadmap">
            <Button>
              Continue Roadmap
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Expandable Reality Check Card */}
      {showRealityCheck && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-amber-500/30 bg-amber-500/5">
            <CardContent className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  <h2 className="font-display text-base font-bold">
                    AI Reality Check: {data.focus.realityCheck.status}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="amber">
                    ~{data.focus.realityCheck.weeksToJobReady} weeks to entry-level ready
                  </Badge>
                  <AiSourceBadge source={data.focus.source} />
                </div>
              </div>
              <p className="text-sm text-foreground">{data.focus.realityCheck.honestAssessment}</p>
              <div className="rounded-xl border border-border bg-card p-3.5 text-xs">
                <span className="font-bold text-primary">Fastest Route: </span>
                <span className="text-muted-foreground">{data.focus.realityCheck.fastestRoute}</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Hero Row: Today's AI Focus + Role Readiness Ring */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="relative overflow-hidden border-primary/25 bg-gradient-to-br from-primary/10 via-card to-accent/5 lg:col-span-2">
          <CardContent className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge className="gap-1">
                <Sparkles className="h-3 w-3" />
                Today&apos;s Focus • {data.focus.headline}
              </Badge>
              <AiSourceBadge source={data.focus.source} />
            </div>

            <div>
              <h2 className="font-display text-xl font-bold md:text-2xl">
                {data.focus.actionTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {data.focus.reason}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-primary" />~{data.focus.estimatedMinutes} mins
                </span>
                <span className="flex items-center gap-1">
                  <Target className="h-3.5 w-3.5 text-accent" />
                  {data.stats.tasksCompleted}/{data.stats.totalTasks} tasks done ({roadmapPct}%)
                </span>
              </div>

              <Link href={data.focus.targetUrl}>
                <Button size="sm">
                  Start Now
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            <HowAiPersonalised
              inputs={data.focus.personalisationInputs}
              source={data.focus.source}
            />
          </CardContent>
        </Card>

        {/* Role Readiness & KPI Stack */}
        <Card className="flex flex-col justify-between">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Role Readiness Score</CardTitle>
            <CardDescription>{data.targetRole.title}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <ReadinessRing score={data.readinessScore} size={136} />
            <div className="grid w-full grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-muted/60 p-2.5">
                <p className="font-display text-lg font-bold">{data.stats.totalHoursLogged}h</p>
                <p className="text-[11px] text-muted-foreground">Logged</p>
              </div>
              <div className="rounded-xl bg-muted/60 p-2.5">
                <p className="font-display text-lg font-bold">{data.stats.quizzesTaken}</p>
                <p className="text-[11px] text-muted-foreground">Quizzes</p>
              </div>
              <div className="rounded-xl bg-muted/60 p-2.5">
                <p className="font-display text-lg font-bold">{data.stats.projectsCompleted}</p>
                <p className="text-[11px] text-muted-foreground">Shipped</p>
              </div>
            </div>
            <Link href="/gap-analysis" className="w-full">
              <Button variant="outline" size="sm" className="w-full">
                Inspect Skill Gap Radar
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row: Weekly Hours + Skill Growth */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Weekly Learning Hours</CardTitle>
            <CardDescription>
              Last 7 days vs your {data.profile.hoursPerWeek} hrs/week pace
            </CardDescription>
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.weeklyHoursChart}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="day" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} unit="h" />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid hsl(var(--border))",
                    backgroundColor: "hsl(var(--card))",
                  }}
                />
                <Bar dataKey="hours" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Verified Skill Trajectory</CardTitle>
            <CardDescription>Skill levels & quiz progression over time</CardDescription>
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.skillGrowth}>
                <defs>
                  <linearGradient id="skillGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid hsl(var(--border))",
                    backgroundColor: "hsl(var(--card))",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="hsl(var(--accent))"
                  strokeWidth={2.5}
                  fill="url(#skillGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Tasks + Active Project + Streak Heatmap */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Checkable Upcoming Tasks */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Upcoming Roadmap Tasks</CardTitle>
              <CardDescription>Check off tasks right here to earn XP and update readiness</CardDescription>
            </div>
            <Link href="/roadmap" className="text-xs font-semibold text-primary hover:underline">
              Full Roadmap →
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {data.upcomingTasks.length === 0 ? (
              <div className="rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300">
                All tasks in your current roadmap are completed! Generate or replan your next sprint.
              </div>
            ) : (
              data.upcomingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5"
                >
                  <button
                    type="button"
                    disabled={togglingTask === task.id}
                    onClick={() => handleCompleteTask(task.id)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <Circle className="h-5 w-5 shrink-0 text-muted-foreground hover:text-primary" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{task.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Week {task.weekNumber} • {task.estimatedHours} hrs
                      </p>
                    </div>
                  </button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={togglingTask === task.id}
                    onClick={() => handleCompleteTask(task.id)}
                  >
                    Done
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Active Project + Badges */}
        <div className="space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <FolderGit2 className="h-4 w-4 text-primary" />
                Active Portfolio Project
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.activeProject ? (
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-sm">{data.activeProject.title}</p>
                    <Badge variant="secondary">{data.activeProject.difficulty}</Badge>
                  </div>
                  <Progress
                    value={
                      data.activeProject.milestones.length > 0
                        ? (data.activeProject.completedMilestones.length /
                            data.activeProject.milestones.length) *
                          100
                        : 0
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {data.activeProject.completedMilestones.length} /{" "}
                    {data.activeProject.milestones.length} milestones complete
                  </p>
                  <Link href="/projects">
                    <Button variant="outline" size="sm" className="w-full">
                      Open Project Tracker
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p>No active portfolio build yet.</p>
                  <Link href="/projects">
                    <Button size="sm" className="w-full">
                      Pick a Project
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Award className="h-4 w-4 text-amber-500" />
                Earned Badges ({data.badges.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {data.badges.length === 0 ? (
                <p className="text-xs text-muted-foreground">Complete a quiz or task to unlock your first badge.</p>
              ) : (
                data.badges.map((b) => (
                  <Badge key={b} variant="amber" className="gap-1">
                    <Zap className="h-3 w-3" />
                    {b}
                  </Badge>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 14-Day Streak Heatmap + Weekly AI Progress Report + Recent Activity */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">14-Day Consistency Heatmap</CardTitle>
            <CardDescription>{data.weeklyReport.headline}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-7 gap-2">
              {data.heatmap.map((cell) => {
                const intensity =
                  cell.hours === 0
                    ? "bg-muted"
                    : cell.hours < 1.5
                    ? "bg-primary/30"
                    : cell.hours < 3
                    ? "bg-primary/65"
                    : "bg-primary";
                return (
                  <div
                    key={cell.date}
                    title={`${cell.label}: ${cell.hours}h`}
                    className={`flex h-11 flex-col items-center justify-center rounded-xl text-[10px] font-medium ${intensity} ${
                      cell.hours >= 2 ? "text-primary-foreground" : "text-foreground"
                    }`}
                  >
                    <span>{cell.label.split(" ")[0]}</span>
                    <span className="font-mono font-bold">{cell.hours}h</span>
                  </div>
                );
              })}
            </div>
            <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-xs leading-relaxed text-muted-foreground">
              <span className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
                <TrendingUp className="h-3.5 w-3.5 text-accent" />
                Weekly AI Progress Summary
              </span>
              {data.weeklyReport.summary}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Activity Feed</CardTitle>
            <CardDescription>Real-time milestones from your profile</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {data.recentActivity.map((act) => (
              <div
                key={act.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border/70 px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span className="truncate font-medium text-foreground">{act.title}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant="secondary">+{act.xpEarned} XP</Badge>
                  <span className="text-muted-foreground">{formatRelativeDate(act.createdAt)}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
