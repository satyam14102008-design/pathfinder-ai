"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  GraduationCap,
  HelpCircle,
  Search,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { CAREER_ROLES, INTEREST_CATEGORIES, MASTER_SKILLS } from "@/lib/data/careers";
import { ProfileContext, SkillLevel, UserSkill } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AiLoader } from "@/components/shared/ai-loader";
import { useApp } from "@/components/providers/app-providers";

const YEARS = ["1st Year", "2nd Year", "3rd Year", "Final Year", "Fresh Graduate", "Career Switcher"];
const LEVELS: SkillLevel[] = ["Beginner", "Intermediate", "Advanced"];

export function OnboardingWizard({ initialProfile }: { initialProfile: ProfileContext }) {
  const router = useRouter();
  const { toast } = useApp();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [name, setName] = useState(initialProfile.name);
  const [degree, setDegree] = useState(initialProfile.degree || "B.Tech Computer Science");
  const [year, setYear] = useState(initialProfile.year || "2nd Year");
  const [college, setCollege] = useState(initialProfile.college || "");
  const [interests, setInterests] = useState<string[]>(
    initialProfile.interests.length > 0 ? initialProfile.interests : ["Web Development"]
  );
  const [skills, setSkills] = useState<UserSkill[]>(
    initialProfile.skills.length > 0
      ? initialProfile.skills
      : [{ name: "Python", level: "Beginner" }]
  );
  const [skillQuery, setSkillQuery] = useState("");
  const [targetRoleSlug, setTargetRoleSlug] = useState(initialProfile.targetRoleSlug || "not-sure");
  const [hoursPerWeek, setHoursPerWeek] = useState(initialProfile.hoursPerWeek || 10);
  const [timelineWeeks, setTimelineWeeks] = useState(initialProfile.timelineWeeks || 12);

  const filteredSkills = useMemo(() => {
    const q = skillQuery.toLowerCase().trim();
    return MASTER_SKILLS.filter((s) => s.toLowerCase().includes(q));
  }, [skillQuery]);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const toggleSkill = (skillName: string) => {
    setSkills((prev) => {
      const exists = prev.some((s) => s.name === skillName);
      if (exists) return prev.filter((s) => s.name !== skillName);
      return [...prev, { name: skillName, level: "Beginner" }];
    });
  };

  const setSkillLevel = (skillName: string, level: SkillLevel) => {
    setSkills((prev) =>
      prev.map((s) => (s.name === skillName ? { ...s, level } : s))
    );
  };

  const savePartial = async (complete = false) => {
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        degree,
        year,
        college,
        interests,
        skills,
        targetRoleSlug,
        hoursPerWeek,
        timelineWeeks,
        onboardingCompleted: complete,
        buildInitialRoadmap: complete,
      }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error ?? "Failed to save progress");
    }
  };

  const handleNext = async () => {
    setError("");
    if (step === 1 && (!name.trim() || !degree.trim())) {
      setError("Please enter your name and degree/background.");
      return;
    }
    if (step === 2 && interests.length === 0) {
      setError("Select at least one tech area you're curious about.");
      return;
    }
    if (step === 3 && skills.length === 0) {
      setError("Add at least one starting skill (even at Beginner level).");
      return;
    }

    setSaving(true);
    try {
      await savePartial(false);
      setStep((s) => Math.min(5, s + 1));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save step");
    } finally {
      setSaving(false);
    }
  };

  const handleBuildPath = async () => {
    setBuilding(true);
    setError("");
    try {
      await savePartial(true);
      toast({
        title: "Your personalised path is ready!",
        description:
          targetRoleSlug === "not-sure"
            ? "Explore your top AI career matches next."
            : "Your roadmap and dashboard are live.",
      });
      router.push(targetRoleSlug === "not-sure" ? "/careers" : "/dashboard");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not finalize onboarding");
      setBuilding(false);
    }
  };

  const progressPct = (step / 5) * 100;

  if (building) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <div className="w-full max-w-lg">
          <AiLoader
            messages={[
              `Calibrating profile for ${name}…`,
              `Evaluating ${skills.length} skills across 12 tech roles…`,
              `Fitting milestones into ${hoursPerWeek} hrs/week × ${timelineWeeks} weeks…`,
              "Finalising your personalised career path…",
            ]}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-4 py-8 md:py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Header & Animated Progress */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-white">
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="font-display text-base font-bold">PathFinder Onboarding</span>
            </div>
            <Badge variant="secondary">Step {step} of 5</Badge>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.35 }}
            />
          </div>
        </div>

        {/* Step Content */}
        <Card className="overflow-hidden">
          <CardContent className="p-6 md:p-8">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="space-y-5"
                >
                  <div className="flex items-center gap-2.5">
                    <GraduationCap className="h-5 w-5 text-primary" />
                    <h1 className="font-display text-2xl font-bold">Tell us about your background</h1>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Takes under 2 minutes. Every step is saved automatically.
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-semibold">Full Name</label>
                      <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold">Degree / Track</label>
                      <Input
                        value={degree}
                        onChange={(e) => setDegree(e.target.value)}
                        placeholder="e.g., B.Tech CS, BCA, B.Com"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold">College / University (Optional)</label>
                      <Input
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        placeholder="e.g., NIT, Delhi University"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold">Current Year / Stage</label>
                    <div className="flex flex-wrap gap-2">
                      {YEARS.map((y) => (
                        <button
                          key={y}
                          type="button"
                          onClick={() => setYear(y)}
                          className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                            year === y
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border bg-background text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {y}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="space-y-5"
                >
                  <div>
                    <h1 className="font-display text-2xl font-bold">What tech areas spark your curiosity?</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Pick 1–4 interests. We use these to rank career fits and personalize project ideas.
                    </p>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                    {INTEREST_CATEGORIES.map((item) => {
                      const selected = interests.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleInterest(item)}
                          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all ${
                            selected
                              ? "border-primary bg-primary/10 text-primary shadow-sm"
                              : "border-border bg-background text-foreground hover:bg-muted"
                          }`}
                        >
                          <span>{item}</span>
                          {selected && <Check className="h-4 w-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="space-y-5"
                >
                  <div>
                    <h1 className="font-display text-2xl font-bold">Your current skills & comfort level</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Select the skills you already know and set your honest level.
                    </p>
                  </div>

                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={skillQuery}
                      onChange={(e) => setSkillQuery(e.target.value)}
                      placeholder="Search skills (e.g., Python, React, SQL, Docker)…"
                      className="pl-10"
                    />
                  </div>

                  <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-border bg-muted/30 p-3">
                    {filteredSkills.map((s) => {
                      const active = skills.some((item) => item.name === s);
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => toggleSkill(s)}
                          className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                            active
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {active ? `✓ ${s}` : `+ ${s}`}
                        </button>
                      );
                    })}
                  </div>

                  {skills.length > 0 && (
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Rate Your Selected Skills ({skills.length})
                      </p>
                      <div className="space-y-2">
                        {skills.map((s) => (
                          <div
                            key={s.name}
                            className="flex flex-col gap-2 rounded-xl border border-border bg-background p-3 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold">{s.name}</span>
                              {s.verifiedScore !== undefined && (
                                <Badge variant="success">Verified {s.verifiedScore}%</Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              {LEVELS.map((lvl) => (
                                <button
                                  key={lvl}
                                  type="button"
                                  onClick={() => setSkillLevel(s.name, lvl)}
                                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                                    s.level === lvl
                                      ? "bg-primary text-primary-foreground"
                                      : "bg-muted text-muted-foreground hover:text-foreground"
                                  }`}
                                >
                                  {lvl}
                                </button>
                              ))}
                              <button
                                type="button"
                                aria-label={`Remove ${s.name}`}
                                onClick={() => toggleSkill(s.name)}
                                className="ml-1 rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-destructive"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="space-y-6"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-primary" />
                      <h1 className="font-display text-2xl font-bold">Goal & Time Commitment</h1>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Not sure which career to pick? Choose &ldquo;Not sure yet&rdquo; and AI will guide you.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold">Target Career Role</label>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => setTargetRoleSlug("not-sure")}
                        className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-sm font-medium sm:col-span-2 ${
                          targetRoleSlug === "not-sure"
                            ? "border-accent bg-accent/10 text-accent"
                            : "border-border bg-background hover:bg-muted"
                        }`}
                      >
                        <HelpCircle className="h-4 w-4 shrink-0" />
                        Not sure yet — Recommend the best paths for my profile!
                      </button>
                      {CAREER_ROLES.map((r) => (
                        <button
                          key={r.slug}
                          type="button"
                          onClick={() => setTargetRoleSlug(r.slug)}
                          className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                            targetRoleSlug === r.slug
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border bg-background text-foreground hover:bg-muted"
                          }`}
                        >
                          {r.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2 rounded-xl border border-border p-4">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-primary" />
                          Hours per week
                        </span>
                        <span className="font-mono text-primary">{hoursPerWeek} hrs/wk</span>
                      </div>
                      <input
                        type="range"
                        min={4}
                        max={35}
                        step={1}
                        value={hoursPerWeek}
                        onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                        aria-label="Hours per week"
                        className="w-full accent-primary"
                      />
                      <div className="flex justify-between text-[11px] text-muted-foreground">
                        <span>4h (Light)</span>
                        <span>15h (Balanced)</span>
                        <span>35h (Intensive)</span>
                      </div>
                    </div>

                    <div className="space-y-2 rounded-xl border border-border p-4">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>Target Timeline</span>
                        <span className="font-mono text-primary">{timelineWeeks} weeks</span>
                      </div>
                      <input
                        type="range"
                        min={4}
                        max={24}
                        step={2}
                        value={timelineWeeks}
                        onChange={(e) => setTimelineWeeks(Number(e.target.value))}
                        aria-label="Target timeline in weeks"
                        className="w-full accent-primary"
                      />
                      <div className="flex justify-between text-[11px] text-muted-foreground">
                        <span>4 wks</span>
                        <span>12 wks</span>
                        <span>24 wks</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 5 && (
                <motion.div
                  key="step5"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="space-y-5"
                >
                  <div>
                    <h1 className="font-display text-2xl font-bold">Ready to build your path</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Review your details—you can refine anything anytime from your profile.
                    </p>
                  </div>

                  <div className="grid gap-3 rounded-2xl border border-border bg-muted/40 p-5 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Student</p>
                      <p className="font-semibold">
                        {name} • {year}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {degree} {college ? `(${college})` : ""}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Goal & Study Budget</p>
                      <p className="font-semibold">
                        {targetRoleSlug === "not-sure"
                          ? "Exploring AI Recommendations"
                          : CAREER_ROLES.find((r) => r.slug === targetRoleSlug)?.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {hoursPerWeek} hrs/week × {timelineWeeks} weeks ({hoursPerWeek * timelineWeeks}{" "}
                        total hrs)
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-xs text-muted-foreground">Interests</p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {interests.map((i) => (
                          <Badge key={i} variant="accent">
                            {i}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-xs text-muted-foreground">Skills ({skills.length})</p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {skills.map((s) => (
                          <Badge key={s.name} variant="secondary">
                            {s.name} ({s.level})
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {error && (
              <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-3.5 py-2 text-xs font-medium text-destructive">
                {error}
              </p>
            )}

            {/* Navigation Footer */}
            <div className="mt-8 flex items-center justify-between border-t border-border pt-5">
              <Button
                type="button"
                variant="outline"
                onClick={() => (step === 1 ? router.push("/dashboard") : setStep((s) => s - 1))}
                disabled={saving}
              >
                <ArrowLeft className="h-4 w-4" />
                {step === 1 ? "Dashboard" : "Back"}
              </Button>

              {step < 5 ? (
                <Button type="button" onClick={handleNext} disabled={saving}>
                  {saving ? "Saving…" : "Continue"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="button" onClick={handleBuildPath} className="px-6">
                  <Sparkles className="h-4 w-4" />
                  Build My Path
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
