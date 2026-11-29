"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  ArrowRight,
  CheckCircle2,
  Radar as RadarIcon,
  Sliders,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ReadinessRing } from "@/components/shared/readiness-ring";
import { AiLoader } from "@/components/shared/ai-loader";
import { HowAiPersonalised } from "@/components/shared/how-ai-personalised";
import { SkillGapAnalysisResult } from "@/lib/types";

interface GapResponse extends SkillGapAnalysisResult {
  roles: Array<{ slug: string; title: string; category: string }>;
  userHoursPerWeek: number;
  userTimelineWeeks: number;
}

export function GapAnalysisView() {
  const [data, setData] = useState<GapResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [simHours, setSimHours] = useState<number>(10);

  const loadGap = async (roleSlug?: string, hours?: number) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (roleSlug) params.set("roleSlug", roleSlug);
      if (hours) params.set("hoursPerWeek", String(hours));
      const res = await fetch(`/api/gap-analysis?${params.toString()}`);
      const json: GapResponse = await res.json();
      setData(json);
      if (!roleSlug) {
        setSelectedRole(json.roleSlug);
        setSimHours(json.userHoursPerWeek);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGap();
  }, []);

  if (loading || !data) {
    return (
      <AiLoader
        messages={[
          "Comparing your verified skills against target role benchmarks…",
          "Computing priority gap weights…",
          "Drafting tailored next steps…",
        ]}
      />
    );
  }

  const radarData = data.gaps.map((g) => ({
    skill: g.skill.length > 14 ? `${g.skill.slice(0, 12)}…` : g.skill,
    fullSkill: g.skill,
    current: g.currentScore,
    required: g.requiredScore,
  }));

  const totalGapPoints = data.gaps.reduce((sum, g) => sum + g.gap, 0);
  const simulatedWeeks = Math.max(3, Math.ceil((totalGapPoints * 0.4) / Math.max(4, simHours)));

  return (
    <div className="space-y-6">
      {/* Header & Role Switcher */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <RadarIcon className="h-6 w-6 text-primary" />
            <h1 className="font-display text-2xl font-bold md:text-3xl">AI Skill Gap Analysis</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Side-by-side comparison of your current profile vs{" "}
            <strong className="text-foreground">{data.roleTitle}</strong> entry-level benchmarks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Simulate target role"
            value={selectedRole}
            onChange={(e) => {
              setSelectedRole(e.target.value);
              loadGap(e.target.value, simHours);
            }}
            className="h-10 rounded-xl border border-border bg-card px-3 text-sm font-medium"
          >
            {data.roles.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.title}
              </option>
            ))}
          </select>
          <Link href="/roadmap">
            <Button>
              Open Roadmap
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      <HowAiPersonalised inputs={data.personalisationInputs} source={data.source} />

      {/* Radar + Readiness + AI Narrative */}
      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Skill Coverage Radar (Current vs Required)</CardTitle>
            <CardDescription>
              Purple = Required for {data.roleTitle} • Teal = Your Current Level
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Required"
                  dataKey="required"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.18}
                />
                <Radar
                  name="Your Skill"
                  dataKey="current"
                  stroke="hsl(var(--accent))"
                  fill="hsl(var(--accent))"
                  fillOpacity={0.35}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid hsl(var(--border))",
                    backgroundColor: "hsl(var(--card))",
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Role Readiness & Narrative</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-5">
              <ReadinessRing score={data.readinessScore} size={116} />
              <div className="space-y-1">
                <p className="font-display text-sm font-bold">{data.roleTitle}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {data.narrativeSummary}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-emerald-500/8 border border-emerald-500/20 p-3.5">
              <p className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-300">
                Existing Strengths
              </p>
              <ul className="mt-1.5 space-y-1 text-xs">
                {data.strengths.map((s) => (
                  <li key={s} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-primary/8 border border-primary/20 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                Recommended Next Step
              </p>
              <p className="mt-1 text-xs text-foreground">{data.recommendedNextStep}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* What-If Simulator */}
      <Card className="border-accent/30 bg-accent/5">
        <CardContent className="flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center">
          <div className="space-y-1">
            <p className="flex items-center gap-2 font-display text-sm font-bold">
              <Sliders className="h-4 w-4 text-accent" />
              What-If Timeline Simulator
            </p>
            <p className="text-xs text-muted-foreground">
              Slide weekly hours to see how fast you can close your remaining {totalGapPoints} gap points for{" "}
              {data.roleTitle}.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="w-48 space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>Weekly study</span>
                <span className="font-mono text-primary">{simHours} hrs/wk</span>
              </div>
              <input
                type="range"
                min={4}
                max={35}
                value={simHours}
                onChange={(e) => setSimHours(Number(e.target.value))}
                aria-label="Simulate weekly hours"
                className="w-full accent-primary"
              />
            </div>
            <div className="rounded-xl border border-border bg-card px-4 py-2 text-center">
              <p className="text-[11px] text-muted-foreground">Estimated Time</p>
              <p className="font-display text-lg font-bold text-accent">~{simulatedWeeks} weeks</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Priority-Sorted Gap Breakdown */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold">Skill Gaps Sorted by Priority</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {data.gaps.map((g) => (
            <Card key={g.skill}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold">{g.skill}</h3>
                    {g.verified && <Badge variant="success">Quiz Verified</Badge>}
                  </div>
                  <Badge
                    variant={
                      g.priority === "Critical"
                        ? "destructive"
                        : g.priority === "High"
                        ? "amber"
                        : g.priority === "Moderate"
                        ? "default"
                        : "success"
                    }
                  >
                    {g.priority}
                  </Badge>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Current: {g.currentScore}/100</span>
                    <span>Target: {g.requiredScore}/100</span>
                  </div>
                  <Progress value={(g.currentScore / Math.max(1, g.requiredScore)) * 100} />
                </div>

                <p className="text-xs text-muted-foreground">{g.whyItMatters}</p>
                <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                  <span className="font-medium text-primary">{g.recommendedAction}</span>
                  <Link href="/skills" className="shrink-0 font-semibold hover:underline">
                    Verify →
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
