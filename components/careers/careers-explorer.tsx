"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Compass,
  GitCompare,
  HelpCircle,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from "lucide-react";
import { CareerRecommendation, CareerRoleDTO, NotSureGuidance } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AiLoader } from "@/components/shared/ai-loader";
import { AiSourceBadge } from "@/components/shared/ai-source-badge";
import { HowAiPersonalised } from "@/components/shared/how-ai-personalised";
import { useApp } from "@/components/providers/app-providers";

interface CareersApiResponse {
  roles: CareerRoleDTO[];
  targetRoleSlug: string;
  recommendations: CareerRecommendation[];
  notSureGuidance?: NotSureGuidance;
  source: "ai" | "template";
  personalisationInputs: string[];
}

function CareersExplorerInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useApp();

  const [data, setData] = useState<CareersApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"match" | "difficulty">("match");
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [selectingSlug, setSelectingSlug] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/careers")
      .then((r) => r.json())
      .then((json) => setData(json))
      .finally(() => setLoading(false));
  }, []);

  const recMap = useMemo(() => {
    const map = new Map<string, CareerRecommendation>();
    data?.recommendations.forEach((r) => map.set(r.slug, r));
    return map;
  }, [data]);

  const filteredRoles = useMemo(() => {
    if (!data) return [];
    return data.roles
      .filter((r) => {
        const matchesQ =
          !query.trim() ||
          r.title.toLowerCase().includes(query.toLowerCase()) ||
          r.category.toLowerCase().includes(query.toLowerCase()) ||
          r.requiredSkills.some((s) => s.name.toLowerCase().includes(query.toLowerCase()));
        const matchesDiff = difficultyFilter === "All" || r.difficulty === difficultyFilter;
        return matchesQ && matchesDiff;
      })
      .sort((a, b) => {
        if (sortBy === "match") {
          const ma = recMap.get(a.slug)?.matchPercentage ?? 40;
          const mb = recMap.get(b.slug)?.matchPercentage ?? 40;
          return mb - ma;
        }
        return a.difficulty.localeCompare(b.difficulty);
      });
  }, [data, query, difficultyFilter, sortBy, recMap]);

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) {
        toast({ title: "Compare up to 3 roles", variant: "info" });
        return prev;
      }
      return [...prev, slug];
    });
  };

  const selectAsGoal = async (slug: string, title: string) => {
    setSelectingSlug(slug);
    try {
      await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetRoleSlug: slug }),
      });
      await fetch("/api/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roleSlug: slug }),
      });
      toast({
        title: `Goal updated to ${title}`,
        description: "Generated a fresh personalised roadmap for this role.",
      });
      router.push("/gap-analysis");
      router.refresh();
    } finally {
      setSelectingSlug(null);
    }
  };

  if (loading || !data) {
    return (
      <AiLoader
        messages={[
          "Matching your profile against 12 tech career paths…",
          "Calculating weighted skill alignment & salary benchmarks…",
          "Preparing personalised fit explanations…",
        ]}
      />
    );
  }

  const comparedRoles = data.roles.filter((r) => compareSlugs.includes(r.slug));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="h-6 w-6 text-primary" />
            <h1 className="font-display text-2xl font-bold md:text-3xl">Explore Tech Careers</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Ranked by your interests, verified skills, and weekly availability. Compare roles side-by-side.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {compareSlugs.length >= 2 && (
            <Button variant="accent" onClick={() => setShowCompare((s) => !s)}>
              <GitCompare className="h-4 w-4" />
              Compare ({compareSlugs.length})
            </Button>
          )}
          <Link href="/skills">
            <Button variant="outline">
              Assess Skills Next
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Not Sure Guidance Banner (Example 1 Output) */}
      {data.notSureGuidance && (
        <Card className="border-accent/40 bg-gradient-to-br from-accent/10 via-card to-primary/5">
          <CardContent className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-accent" />
                <h2 className="font-display text-lg font-bold">
                  Undecided? Here&apos;s Your Personalised Career Compass
                </h2>
              </div>
              <AiSourceBadge source={data.source} />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Recommended Paths
                </p>
                <ul className="space-y-1.5 text-sm font-medium">
                  {data.notSureGuidance.recommendedPaths.map((p) => (
                    <li key={p} className="flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Recommended Skills & Next Step
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {data.notSureGuidance.recommendedSkills.map((s) => (
                    <Badge key={s} variant="secondary">
                      {s}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground pt-1">
                  <strong className="text-foreground">Next Step:</strong> {data.notSureGuidance.nextStep}
                </p>
                <p className="text-xs text-primary font-medium">
                  Suggested Action: {data.notSureGuidance.suggestedAction}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <HowAiPersonalised inputs={data.personalisationInputs} source={data.source} />

      {/* Top AI Matches Highlight */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold">Top Matches for You</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {data.recommendations.slice(0, 3).map((rec, idx) => {
            const role = data.roles.find((r) => r.slug === rec.slug);
            const isGoal = data.targetRoleSlug === rec.slug;
            return (
              <motion.div
                key={rec.slug}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
              >
                <Card
                  className={`flex h-full flex-col justify-between ${
                    idx === 0 ? "border-primary/40 shadow-elevated" : ""
                  }`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={idx === 0 ? "default" : "accent"}>
                        {rec.matchPercentage}% Match
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        ~{rec.estimatedWeeksToReady} wks to ready
                      </span>
                    </div>
                    <CardTitle className="pt-2">{rec.title}</CardTitle>
                    <CardDescription className="text-xs">
                      {role?.salaryIndia} • {role?.demandLevel} Demand
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {rec.whyItFits}
                      </p>
                      <div>
                        <p className="text-[11px] font-semibold text-muted-foreground mb-1">
                          Skills to build:
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {rec.missingCoreSkills.map((s) => (
                            <Badge key={s} variant="outline" className="text-[11px]">
                              {s}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        className="flex-1"
                        variant={isGoal ? "secondary" : "default"}
                        disabled={selectingSlug === rec.slug}
                        onClick={() => selectAsGoal(rec.slug, rec.title)}
                      >
                        {isGoal ? (
                          <>
                            <Check className="h-3.5 w-3.5" /> Current Goal
                          </>
                        ) : selectingSlug === rec.slug ? (
                          "Updating…"
                        ) : (
                          <>
                            <Target className="h-3.5 w-3.5" /> Select Goal
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant={compareSlugs.includes(rec.slug) ? "accent" : "outline"}
                        onClick={() => toggleCompare(rec.slug)}
                      >
                        {compareSlugs.includes(rec.slug) ? "Added" : "Compare"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Comparison View */}
      {showCompare && comparedRoles.length >= 2 && (
        <Card className="border-primary/30">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Side-by-Side Role Comparison</CardTitle>
              <CardDescription>Compare salary, difficulty, typical day & required stack</CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setShowCompare(false)}>
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-2.5 pr-4 font-semibold text-muted-foreground">Dimension</th>
                  {comparedRoles.map((r) => (
                    <th key={r.slug} className="py-2.5 px-3 font-display text-sm font-bold">
                      {r.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                <tr>
                  <td className="py-3 pr-4 font-semibold text-muted-foreground">AI Match</td>
                  {comparedRoles.map((r) => (
                    <td key={r.slug} className="py-3 px-3 font-bold text-primary">
                      {recMap.get(r.slug)?.matchPercentage ?? 55}%
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-muted-foreground">Salary (India / Global)</td>
                  {comparedRoles.map((r) => (
                    <td key={r.slug} className="py-3 px-3">
                      {r.salaryIndia} / {r.salaryGlobal}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-muted-foreground">Difficulty & Demand</td>
                  {comparedRoles.map((r) => (
                    <td key={r.slug} className="py-3 px-3">
                      {r.difficulty} • {r.demandLevel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-muted-foreground">Typical Day</td>
                  {comparedRoles.map((r) => (
                    <td key={r.slug} className="py-3 px-3 text-muted-foreground">
                      {r.typicalDay}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-muted-foreground">Core Skills</td>
                  {comparedRoles.map((r) => (
                    <td key={r.slug} className="py-3 px-3">
                      <div className="flex flex-wrap gap-1">
                        {r.requiredSkills.slice(0, 4).map((s) => (
                          <Badge key={s.name} variant="secondary" className="text-[10px]">
                            {s.name}
                          </Badge>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Search & Filter Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter 12+ roles by title, category, or skill (e.g., Python, Figma, Cloud)…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {["All", "Beginner-Friendly", "Intermediate", "Advanced"].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setDifficultyFilter(lvl)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                difficultyFilter === lvl
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {lvl}
            </button>
          ))}
          <select
            aria-label="Sort roles"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "match" | "difficulty")}
            className="h-8 rounded-xl border border-border bg-background px-2.5 text-xs font-medium"
          >
            <option value="match">Sort: Best Match</option>
            <option value="difficulty">Sort: Difficulty</option>
          </select>
        </div>
      </div>

      {/* All 12+ Curated Roles Catalog */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredRoles.map((role) => {
          const rec = recMap.get(role.slug);
          const isGoal = data.targetRoleSlug === role.slug;
          return (
            <Card key={role.slug} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="secondary">{role.category}</Badge>
                  <div className="flex items-center gap-1.5">
                    {rec && <Badge variant="default">{rec.matchPercentage}% Fit</Badge>}
                    <Badge variant="outline">{role.difficulty}</Badge>
                  </div>
                </div>
                <CardTitle className="pt-2">{role.title}</CardTitle>
                <CardDescription>{role.tagline}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <p className="leading-relaxed text-muted-foreground">{role.description}</p>

                <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted/50 p-3">
                  <div>
                    <p className="text-[10px] uppercase text-muted-foreground">Salary (IN / Global)</p>
                    <p className="font-semibold text-foreground">
                      {role.salaryIndia} • {role.salaryGlobal}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-muted-foreground">Growth Outlook</p>
                    <p className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                      <TrendingUp className="h-3 w-3" /> {role.demandLevel} Demand
                    </p>
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 font-semibold text-foreground">Typical Day:</p>
                  <p className="text-muted-foreground">{role.typicalDay}</p>
                </div>

                <div className="flex flex-wrap gap-1">
                  {role.requiredSkills.map((s) => (
                    <Badge key={s.name} variant="outline" className="text-[11px]">
                      {s.name}
                    </Badge>
                  ))}
                </div>

                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm"
                    className="flex-1"
                    variant={isGoal ? "secondary" : "default"}
                    disabled={selectingSlug === role.slug}
                    onClick={() => selectAsGoal(role.slug, role.title)}
                  >
                    {isGoal ? "Selected Goal ✓" : "Select as my goal"}
                  </Button>
                  <Button
                    size="sm"
                    variant={compareSlugs.includes(role.slug) ? "accent" : "outline"}
                    onClick={() => toggleCompare(role.slug)}
                  >
                    {compareSlugs.includes(role.slug) ? "In Compare" : "+ Compare"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function CareersExplorer() {
  return (
    <Suspense fallback={<AiLoader />}>
      <CareersExplorerInner />
    </Suspense>
  );
}
