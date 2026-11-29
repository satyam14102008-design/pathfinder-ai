"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  GitBranch,
  LayoutList,
  Map as MapIcon,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { AiLoader } from "@/components/shared/ai-loader";
import { AiSourceBadge } from "@/components/shared/ai-source-badge";
import { HowAiPersonalised } from "@/components/shared/how-ai-personalised";
import { useApp } from "@/components/providers/app-providers";
import { RoadmapDiff, RoadmapPhaseDTO } from "@/lib/types";

interface RoadmapPayload {
  id: string;
  targetRoleSlug: string;
  title: string;
  totalWeeks: number;
  hoursPerWeek: number;
  totalHours: number;
  summary: string;
  source: "ai" | "template";
  personalisationInputs: string[];
  diffSummary: RoadmapDiff | null;
  phases: RoadmapPhaseDTO[];
}

function RoadmapInner() {
  const searchParams = useSearchParams();
  const { toast } = useApp();

  const [roadmap, setRoadmap] = useState<RoadmapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"timeline" | "weekly" | "calendar">("timeline");
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Replan modal state
  const [showReplan, setShowReplan] = useState(searchParams.get("replan") === "1");
  const [replanReason, setReplanReason] = useState("I fell behind and need a lighter catch-up pace");
  const [newHours, setNewHours] = useState(8);
  const [newWeeks, setNewWeeks] = useState(12);
  const [replanning, setReplanning] = useState(false);

  const loadRoadmap = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/roadmap", { cache: "no-store" });
      const json = await res.json();
      setRoadmap(json.roadmap);
      if (json.roadmap) {
        setNewHours(json.roadmap.hoursPerWeek);
        setNewWeeks(json.roadmap.totalWeeks);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoadmap();
  }, []);

  const toggleTask = async (taskId: string, nextCompleted: boolean) => {
    if (!roadmap) return;
    setTogglingId(taskId);
    // Optimistic update
    setRoadmap({
      ...roadmap,
      phases: roadmap.phases.map((p) => ({
        ...p,
        tasks: p.tasks.map((t) =>
          t.id === taskId ? { ...t, completed: nextCompleted } : t
        ),
      })),
    });

    try {
      const res = await fetch("/api/roadmap", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, completed: nextCompleted }),
      });
      if (res.ok && nextCompleted) {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
        toast({
          title: "Milestone task completed! +30 XP",
          description: "Dashboard and readiness score updated live.",
        });
      }
    } catch {
      await loadRoadmap();
    } finally {
      setTogglingId(null);
    }
  };

  const handleReplan = async (e: React.FormEvent) => {
    e.preventDefault();
    setReplanning(true);
    try {
      const res = await fetch("/api/roadmap/replan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: replanReason,
          newHoursPerWeek: newHours,
          newWeeks,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Replan failed");
      setRoadmap(data.roadmap);
      setShowReplan(false);
      toast({
        title: "Roadmap adapted!",
        description: `Rebalanced to ${newHours} hrs/week across ${newWeeks} weeks.`,
      });
    } catch {
      toast({ title: "Could not replan roadmap", variant: "error" });
    } finally {
      setReplanning(false);
    }
  };

  if (loading || !roadmap) {
    return (
      <AiLoader
        messages={[
          "Building your week-by-week learning roadmap…",
          "Validating total hours against your weekly budget…",
          "Attaching curated free resources & checkpoints…",
        ]}
      />
    );
  }

  const allTasks = roadmap.phases.flatMap((p) => p.tasks);
  const doneCount = allTasks.filter((t) => t.completed).length;
  const pct = allTasks.length > 0 ? Math.round((doneCount / allTasks.length) * 100) : 0;

  // Group tasks by weekNumber for Weekly / Calendar view
  const weeksMap = new Map<number, typeof allTasks>();
  for (let w = 1; w <= roadmap.totalWeeks; w++) {
    weeksMap.set(w, []);
  }
  for (const t of allTasks) {
    const w = Math.min(roadmap.totalWeeks, Math.max(1, t.weekNumber));
    const list = weeksMap.get(w) ?? [];
    list.push(t);
    weeksMap.set(w, list);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <MapIcon className="h-6 w-6 text-primary" />
            <h1 className="font-display text-2xl font-bold md:text-3xl">{roadmap.title}</h1>
            <AiSourceBadge source={roadmap.source} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{roadmap.summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setShowReplan(true)}>
            <RefreshCw className="h-4 w-4 text-primary" />
            Re-plan my roadmap
          </Button>
          <Link href="/projects">
            <Button>
              Build Projects
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Replan Diff Banner */}
      {roadmap.diffSummary && (
        <Card className="border-accent/40 bg-accent/5">
          <CardContent className="p-4 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-accent">
              <GitBranch className="h-4 w-4" />
              Roadmap Adapted: {roadmap.diffSummary.reason}
            </div>
            <div className="grid gap-3 sm:grid-cols-3 pt-1">
              <div>
                <p className="font-semibold text-foreground">Added / Prioritized</p>
                <ul className="mt-1 space-y-0.5 text-muted-foreground">
                  {roadmap.diffSummary.addedTasks.map((x) => (
                    <li key={x}>+ {x}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-foreground">Rebalanced Scope</p>
                <ul className="mt-1 space-y-0.5 text-muted-foreground">
                  {roadmap.diffSummary.adjustedTasks.slice(0, 3).map((x) => (
                    <li key={x}>• {x}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-foreground">Schedule Adjustments</p>
                <ul className="mt-1 space-y-0.5 text-muted-foreground">
                  {roadmap.diffSummary.removedOrMerged.map((x) => (
                    <li key={x}>~ {x}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Bar + View Switcher */}
      <Card>
        <CardContent className="flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center">
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span>
                Progress: {doneCount}/{allTasks.length} tasks completed ({pct}%)
              </span>
              <span className="font-mono text-muted-foreground">
                Budget: {roadmap.totalHours}h total ({roadmap.hoursPerWeek}h/wk × {roadmap.totalWeeks}{" "}
                wks)
              </span>
            </div>
            <Progress value={pct} />
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-muted p-1">
            {[
              { id: "timeline", label: "Timeline", icon: LayoutList },
              { id: "weekly", label: "Weekly", icon: Clock },
              { id: "calendar", label: "Calendar", icon: Calendar },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id as "timeline" | "weekly" | "calendar")}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    viewMode === tab.id
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <HowAiPersonalised inputs={roadmap.personalisationInputs} source={roadmap.source} />

      {/* TIMELINE VIEW */}
      {viewMode === "timeline" && (
        <div className="space-y-6">
          {roadmap.phases.map((phase) => {
            const phaseDone = phase.tasks.filter((t) => t.completed).length;
            return (
              <Card key={phase.id ?? phase.order}>
                <CardHeader className="border-b border-border/70 bg-muted/25 pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="default">{phase.weekRange}</Badge>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {phaseDone}/{phase.tasks.length} tasks done
                    </span>
                  </div>
                  <CardTitle className="pt-1 text-lg">{phase.title}</CardTitle>
                  <CardDescription>{phase.focus}</CardDescription>
                </CardHeader>

                <CardContent className="divide-y divide-border/70 p-0">
                  {phase.tasks.map((task) => (
                    <div
                      key={task.id ?? task.title}
                      className={`flex flex-col gap-3 p-5 transition-colors sm:flex-row sm:items-start sm:justify-between ${
                        task.completed ? "bg-emerald-500/5" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <button
                          type="button"
                          disabled={togglingId === task.id}
                          onClick={() => task.id && toggleTask(task.id, !task.completed)}
                          aria-label={`Mark ${task.title} as ${
                            task.completed ? "incomplete" : "complete"
                          }`}
                          className="mt-0.5 shrink-0 text-primary transition-transform active:scale-90"
                        >
                          {task.completed ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                          ) : (
                            <Circle className="h-5 w-5 text-muted-foreground hover:text-primary" />
                          )}
                        </button>

                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p
                              className={`text-sm font-semibold ${
                                task.completed ? "line-through text-muted-foreground" : "text-foreground"
                              }`}
                            >
                              {task.title}
                            </p>
                            <Badge variant="secondary" className="text-[10px]">
                              Week {task.weekNumber}
                            </Badge>
                            <Badge variant="outline" className="text-[10px]">
                              {task.estimatedHours}h
                            </Badge>
                          </div>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {task.description}
                          </p>
                          <div className="flex flex-wrap gap-2 pt-1">
                            {task.resources.map((res) => (
                              <a
                                key={res.url}
                                href={res.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-primary hover:bg-muted"
                              >
                                {res.title}
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="bg-primary/5 px-5 py-3 text-xs">
                    <span className="font-bold text-primary">Phase Checkpoint: </span>
                    <span className="text-foreground">{phase.checkpoint}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* WEEKLY / KANBAN-STYLE VIEW */}
      {viewMode === "weekly" && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from(weeksMap.entries()).map(([weekNum, tasks]) => (
            <Card key={weekNum} className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">Week {weekNum}</Badge>
                  <span className="font-mono text-xs text-muted-foreground">
                    {tasks.reduce((s, t) => s + t.estimatedHours, 0)}h planned
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5 flex-1">
                {tasks.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Buffer / revision week or project polish.
                  </p>
                ) : (
                  tasks.map((task) => (
                    <button
                      key={task.id ?? task.title}
                      type="button"
                      onClick={() => task.id && toggleTask(task.id, !task.completed)}
                      className="flex w-full items-start gap-2.5 rounded-xl border border-border bg-background p-3 text-left text-xs hover:border-primary/40"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      )}
                      <div>
                        <p className={`font-semibold ${task.completed ? "line-through opacity-60" : ""}`}>
                          {task.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground">{task.estimatedHours} hrs</p>
                      </div>
                    </button>
                  ))
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* CALENDAR GRID VIEW */}
      {viewMode === "calendar" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{roadmap.totalWeeks}-Week Sprint Calendar</CardTitle>
            <CardDescription>Click any task chip to mark it done</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from(weeksMap.entries()).map(([weekNum, tasks]) => {
              const allDone = tasks.length > 0 && tasks.every((t) => t.completed);
              return (
                <div
                  key={weekNum}
                  className={`rounded-xl border p-3 text-xs ${
                    allDone
                      ? "border-emerald-500/40 bg-emerald-500/10"
                      : "border-border bg-muted/30"
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>W{weekNum}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {tasks.reduce((s, t) => s + t.estimatedHours, 0)}h
                    </span>
                  </div>
                  <div className="mt-2 space-y-1">
                    {tasks.map((t) => (
                      <button
                        key={t.id ?? t.title}
                        type="button"
                        onClick={() => t.id && toggleTask(t.id, !t.completed)}
                        className={`block w-full truncate rounded-lg px-2 py-1 text-left text-[11px] font-medium ${
                          t.completed
                            ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 line-through"
                            : "bg-card text-foreground hover:bg-primary/10"
                        }`}
                        title={t.title}
                      >
                        {t.title}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Adaptive Re-plan Modal */}
      <AnimatePresence>
        {showReplan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elevated"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Adapt My Roadmap</h2>
                <button
                  type="button"
                  onClick={() => setShowReplan(false)}
                  aria-label="Close modal"
                  className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Completed tasks are preserved. Remaining weeks adjust automatically.
              </p>

              <form onSubmit={handleReplan} className="mt-4 space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: "I fell behind", reason: "I fell behind by a week and need a catch-up plan", hrs: roadmap.hoursPerWeek },
                    { label: "Less time now", reason: "I have less time now due to college exams", hrs: Math.max(4, roadmap.hoursPerWeek - 4) },
                    { label: "Accelerate!", reason: "I want to accelerate and finish faster", hrs: Math.min(30, roadmap.hoursPerWeek + 6) },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setReplanReason(preset.reason);
                        setNewHours(preset.hrs);
                      }}
                      className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium hover:border-primary/40"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">What changed?</label>
                  <Input
                    value={replanReason}
                    onChange={(e) => setReplanReason(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Hours / week ({newHours}h)</label>
                    <input
                      type="range"
                      min={4}
                      max={35}
                      value={newHours}
                      onChange={(e) => setNewHours(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Weeks ({newWeeks}w)</label>
                    <input
                      type="range"
                      min={4}
                      max={24}
                      step={2}
                      value={newWeeks}
                      onChange={(e) => setNewWeeks(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setShowReplan(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={replanning}>
                    <Sparkles className="h-4 w-4" />
                    {replanning ? "Rebuilding…" : "Re-plan & Show Diff"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function RoadmapView() {
  return (
    <Suspense fallback={<AiLoader />}>
      <RoadmapInner />
    </Suspense>
  );
}
