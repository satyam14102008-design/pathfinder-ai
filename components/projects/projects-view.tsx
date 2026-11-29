"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  FolderGit2,
  Github,
  Play,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { AiLoader } from "@/components/shared/ai-loader";
import { AiSourceBadge } from "@/components/shared/ai-source-badge";
import { useApp } from "@/components/providers/app-providers";

interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  estimatedHours: number;
  skills: string[];
  portfolioImpact: string;
  techStack: string[];
  features: string[];
  milestones: string[];
  whyItFits: string;
  tracking: {
    id: string;
    status: string;
    githubUrl: string;
    completedMilestones: number[];
  } | null;
}

interface AiIdea {
  title: string;
  description: string;
  difficulty: string;
  estimatedHours: number;
  skills: string[];
  portfolioImpact: string;
  techStack: string[];
  features: string[];
  milestones: string[];
  whyItFits: string;
}

export function ProjectsView() {
  const { toast } = useApp();
  const [roleSlug, setRoleSlug] = useState("");
  const [roles, setRoles] = useState<Array<{ slug: string; title: string }>>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [aiIdeas, setAiIdeas] = useState<AiIdea[]>([]);
  const [source, setSource] = useState<"ai" | "template">("template");
  const [loading, setLoading] = useState(true);
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [githubInputs, setGithubInputs] = useState<Record<string, string>>({});

  const loadProjects = async (slug?: string) => {
    setLoading(true);
    try {
      const q = slug ? `?roleSlug=${encodeURIComponent(slug)}` : "";
      const res = await fetch(`/api/projects${q}`);
      const json = await res.json();
      setRoleSlug(json.roleSlug);
      setRoles(json.roles ?? []);
      setProjects(json.projects ?? []);
      setAiIdeas(json.aiIdeas ?? []);
      setSource(json.source ?? "template");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleAction = async (
    projectId: string,
    action: "start" | "toggle_milestone" | "complete",
    extra?: { milestoneIndex?: number; githubUrl?: string; whyItFits?: string }
  ) => {
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, action, ...extra }),
    });
    if (res.ok) {
      if (action === "start") {
        toast({ title: "Project added to your active tracker! +25 XP" });
      } else if (action === "complete") {
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.65 } });
        toast({
          title: "Portfolio project shipped! +100 XP",
          description: "Unlocked Portfolio Shipper badge.",
        });
      }
      await loadProjects(roleSlug);
    }
  };

  if (loading) {
    return (
      <AiLoader
        messages={[
          "Curating portfolio builds matched to your skill level…",
          "Tailoring tech stack & milestone checklists…",
        ]}
      />
    );
  }

  const visible = projects.filter(
    (p) => difficultyFilter === "All" || p.difficulty === difficultyFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <FolderGit2 className="h-6 w-6 text-primary" />
            <h1 className="font-display text-2xl font-bold md:text-3xl">Portfolio Projects</h1>
            <AiSourceBadge source={source} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Proof beats certificates. Pick a level-matched build, check off milestones, and attach your GitHub repo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter projects by role"
            value={roleSlug}
            onChange={(e) => loadProjects(e.target.value)}
            className="h-10 rounded-xl border border-border bg-card px-3 text-sm font-medium"
          >
            {roles.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.title}
              </option>
            ))}
          </select>
          <Link href="/interview-prep">
            <Button variant="outline">
              Interview Prep
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Difficulty Filter */}
      <div className="flex flex-wrap gap-2">
        {["All", "Beginner", "Intermediate", "Advanced"].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDifficultyFilter(d)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              difficultyFilter === d
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      {/* Project Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        {visible.map((proj) => {
          const isStarted = Boolean(proj.tracking);
          const isDone = proj.tracking?.status === "completed";
          const completedSet = new Set(proj.tracking?.completedMilestones ?? []);
          const pct =
            proj.milestones.length > 0
              ? Math.round((completedSet.size / proj.milestones.length) * 100)
              : 0;

          return (
            <Card
              key={proj.id}
              className={`flex flex-col justify-between ${
                isDone
                  ? "border-emerald-500/40"
                  : isStarted
                  ? "border-primary/40 shadow-elevated"
                  : ""
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge
                      variant={
                        proj.difficulty === "Beginner"
                          ? "accent"
                          : proj.difficulty === "Intermediate"
                          ? "default"
                          : "amber"
                      }
                    >
                      {proj.difficulty}
                    </Badge>
                    <Badge variant="outline">{proj.portfolioImpact} Impact</Badge>
                  </div>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" /> ~{proj.estimatedHours}h
                  </span>
                </div>
                <CardTitle className="pt-2">{proj.title}</CardTitle>
                <CardDescription>{proj.description}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4 text-xs">
                <div className="rounded-xl bg-primary/8 p-3 text-foreground">
                  <span className="font-bold text-primary">Why this fits you: </span>
                  {proj.whyItFits}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {proj.techStack.map((t) => (
                    <Badge key={t} variant="secondary" className="text-[11px]">
                      {t}
                    </Badge>
                  ))}
                </div>

                <div>
                  <p className="mb-1.5 font-semibold text-foreground">Core Features to Build:</p>
                  <ul className="grid gap-1 text-muted-foreground sm:grid-cols-2">
                    {proj.features.map((f) => (
                      <li key={f} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Milestones */}
                <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-3.5">
                  <div className="flex items-center justify-between font-semibold">
                    <span>Step-by-Step Milestones</span>
                    {isStarted && <span>{pct}%</span>}
                  </div>
                  {isStarted && <Progress value={pct} />}
                  <div className="space-y-1.5 pt-1">
                    {proj.milestones.map((m, idx) => {
                      const done = completedSet.has(idx);
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            handleAction(proj.id, "toggle_milestone", { milestoneIndex: idx })
                          }
                          className="flex w-full items-center gap-2 text-left hover:text-primary"
                        >
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                          ) : (
                            <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
                          )}
                          <span className={done ? "line-through text-muted-foreground" : ""}>
                            {m}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Actions */}
                {!isStarted ? (
                  <Button
                    className="w-full"
                    onClick={() =>
                      handleAction(proj.id, "start", { whyItFits: proj.whyItFits })
                    }
                  >
                    <Play className="h-4 w-4" />
                    Start Project
                  </Button>
                ) : !isDone ? (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                      <Github className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        value={githubInputs[proj.id] ?? proj.tracking?.githubUrl ?? ""}
                        onChange={(e) =>
                          setGithubInputs((prev) => ({ ...prev, [proj.id]: e.target.value }))
                        }
                        placeholder="https://github.com/username/repo"
                        className="h-9 pl-8 text-xs"
                      />
                    </div>
                    <Button
                      size="sm"
                      variant="accent"
                      onClick={() =>
                        handleAction(proj.id, "complete", {
                          githubUrl: githubInputs[proj.id] ?? "",
                        })
                      }
                    >
                      Mark Completed
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between rounded-xl bg-emerald-500/10 px-3.5 py-2.5 text-emerald-700 dark:text-emerald-300">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="h-4 w-4" /> Completed & Shipped!
                    </span>
                    {proj.tracking?.githubUrl && (
                      <a
                        href={proj.tracking.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium underline"
                      >
                        GitHub Repo <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Extra AI-generated Ideas if Gemini enabled */}
      {aiIdeas.length > 0 && (
        <div className="space-y-3 pt-2">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold">
            <Sparkles className="h-5 w-5 text-primary" />
            Bonus AI-Generated Ideas Tailored to Your Interests
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {aiIdeas.map((idea) => (
              <Card key={idea.title} className="border-primary/25">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge>{idea.difficulty}</Badge>
                    <AiSourceBadge source="ai" />
                  </div>
                  <CardTitle className="pt-2 text-base">{idea.title}</CardTitle>
                  <CardDescription>{idea.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  <p className="text-primary font-medium">{idea.whyItFits}</p>
                  <div className="flex flex-wrap gap-1">
                    {idea.techStack.map((t) => (
                      <Badge key={t} variant="secondary">
                        {t}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
