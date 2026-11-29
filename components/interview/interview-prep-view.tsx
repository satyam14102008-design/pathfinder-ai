"use client";

import React, { useEffect, useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  CheckSquare,
  MessageSquare,
  Send,
  Sparkles,
  Square,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { AiLoader } from "@/components/shared/ai-loader";
import { AiSourceBadge } from "@/components/shared/ai-source-badge";
import { useApp } from "@/components/providers/app-providers";
import { formatRelativeDate } from "@/lib/utils";

interface TechQ {
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard";
  question: string;
  whyAskedForYou: string;
  keyPoints: string[];
}

interface InterviewResponse {
  roleSlug: string;
  roleTitle: string;
  technicalQuestions: TechQ[];
  behavioralQuestions: Array<{ question: string; starTip: string }>;
  resumeChecklist: string[];
  checkedResumeItems: Record<string, boolean>;
  history: Array<{
    id: string;
    topic: string;
    question: string;
    userAnswer: string;
    score: number;
    strengths: string[];
    improvements: string[];
    modelAnswer: string;
    source: string;
    createdAt: string;
  }>;
  roles: Array<{ slug: string; title: string }>;
  source: "ai" | "template";
}

export function InterviewPrepView() {
  const { toast } = useApp();
  const [data, setData] = useState<InterviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedQuestion, setSelectedQuestion] = useState<TechQ | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadData = async (slug?: string) => {
    setLoading(true);
    try {
      const q = slug ? `?roleSlug=${encodeURIComponent(slug)}` : "";
      const res = await fetch(`/api/interview${q}`);
      const json: InterviewResponse = await res.json();
      setData(json);
      if (json.technicalQuestions.length > 0) {
        setSelectedQuestion(json.technicalQuestions[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const submitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data || !selectedQuestion || !userAnswer.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roleSlug: data.roleSlug,
          topic: selectedQuestion.topic,
          question: selectedQuestion.question,
          userAnswer,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Evaluation failed");
      setData((prev) =>
        prev ? { ...prev, history: [json.session, ...prev.history] } : prev
      );
      setUserAnswer("");
      toast({
        title: `Mock Answer Scored: ${json.session.score}/100 (+35 XP)`,
        description: "Review strengths, improvements, and the model answer below.",
      });
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "Could not score answer",
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const toggleResumeItem = async (idx: number) => {
    if (!data) return;
    const key = String(idx);
    const nextVal = !data.checkedResumeItems[key];
    setData({
      ...data,
      checkedResumeItems: { ...data.checkedResumeItems, [key]: nextVal },
    });
    await fetch("/api/interview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, checked: nextVal }),
    });
  };

  if (loading || !data) {
    return (
      <AiLoader
        messages={[
          "Generating targeted technical & behavioral questions…",
          "Tailoring interview prompts around your skill gaps…",
        ]}
      />
    );
  }

  const checklistDone = data.resumeChecklist.filter(
    (_, idx) => data.checkedResumeItems[String(idx)]
  ).length;
  const portfolioPct =
    data.resumeChecklist.length > 0
      ? Math.round((checklistDone / data.resumeChecklist.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Briefcase className="h-6 w-6 text-primary" />
            <h1 className="font-display text-2xl font-bold md:text-3xl">
              Interview & Opportunity Prep
            </h1>
            <AiSourceBadge source={data.source} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Targeted mock interviews and portfolio readiness checklist for{" "}
            <strong className="text-foreground">{data.roleTitle}</strong>.
          </p>
        </div>

        <select
          aria-label="Select interview prep role"
          value={data.roleSlug}
          onChange={(e) => loadData(e.target.value)}
          className="h-10 rounded-xl border border-border bg-card px-3 text-sm font-medium"
        >
          {data.roles.map((r) => (
            <option key={r.slug} value={r.slug}>
              {r.title}
            </option>
          ))}
        </select>
      </div>

      {/* Interactive Mock Interview Studio + Resume Checklist */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="border-primary/25 lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <Badge className="gap-1">
                <MessageSquare className="h-3 w-3" />
                Interactive Mock Interview
              </Badge>
              {selectedQuestion && (
                <Badge variant="outline">{selectedQuestion.difficulty}</Badge>
              )}
            </div>
            <CardTitle className="pt-2 text-lg">
              {selectedQuestion?.question ?? "Select a question below to practice"}
            </CardTitle>
            {selectedQuestion && (
              <CardDescription>{selectedQuestion.whyAskedForYou}</CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={submitAnswer} className="space-y-3">
              <Textarea
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Type how you would explain this clearly to an interviewer (include definitions, tradeoffs, and a project example)…"
                rows={4}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  Tip: Aim for 3–5 clear sentences covering concept + tradeoff + example.
                </p>
                <Button type="submit" disabled={submitting || userAnswer.trim().length < 5}>
                  <Send className="h-4 w-4" />
                  {submitting ? "Evaluating Answer…" : "Submit for AI Feedback"}
                </Button>
              </div>
            </form>

            {/* Latest Evaluation Highlight */}
            {data.history[0] && (
              <div className="rounded-2xl border border-border bg-muted/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold">
                    Latest Feedback: {data.history[0].topic}
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant={data.history[0].score >= 75 ? "success" : "amber"}>
                      Score: {data.history[0].score}/100
                    </Badge>
                    <AiSourceBadge source={data.history[0].source} />
                  </div>
                </div>
                <div className="grid gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <p className="font-bold text-emerald-600 dark:text-emerald-400">Strengths</p>
                    <ul className="mt-1 space-y-1 text-muted-foreground">
                      {data.history[0].strengths.map((s) => (
                        <li key={s}>✓ {s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-bold text-amber-600 dark:text-amber-400">How to Improve</p>
                    <ul className="mt-1 space-y-1 text-muted-foreground">
                      {data.history[0].improvements.map((imp) => (
                        <li key={imp}>• {imp}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-card p-3 text-xs">
                  <p className="font-bold text-primary">Model Answer Guide</p>
                  <p className="mt-1 text-muted-foreground">{data.history[0].modelAnswer}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Resume & Portfolio Readiness Checklist */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Portfolio & Resume Readiness</CardTitle>
            <CardDescription>{portfolioPct}% complete for {data.roleTitle}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={portfolioPct} />
            <div className="space-y-2.5">
              {data.resumeChecklist.map((item, idx) => {
                const checked = Boolean(data.checkedResumeItems[String(idx)]);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleResumeItem(idx)}
                    className="flex w-full items-start gap-2.5 rounded-xl border border-border bg-background p-3 text-left text-xs hover:border-primary/40"
                  >
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    )}
                    <span className={checked ? "line-through text-muted-foreground" : ""}>
                      {item}
                    </span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Question Bank (Technical + Behavioral) */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Targeted Technical Questions</CardTitle>
            <CardDescription>Click any question to practice it in the Mock Interview box</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {data.technicalQuestions.map((q) => {
              const active = selectedQuestion?.question === q.question;
              return (
                <button
                  key={q.question}
                  type="button"
                  onClick={() => setSelectedQuestion(q)}
                  className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? "border-primary bg-primary/8"
                      : "border-border bg-background hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="text-[10px]">
                      {q.topic}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      {q.difficulty}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm font-semibold">{q.question}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{q.whyAskedForYou}</p>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Behavioral Questions (STAR Method)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.behavioralQuestions.map((b) => (
                <div key={b.question} className="rounded-xl border border-border p-3.5 text-xs space-y-1.5">
                  <p className="text-sm font-semibold text-foreground">{b.question}</p>
                  <p className="text-muted-foreground">
                    <Sparkles className="mr-1 inline h-3.5 w-3.5 text-primary" />
                    {b.starTip}
                  </p>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setSelectedQuestion({
                        topic: "Behavioral (STAR)",
                        difficulty: "Medium",
                        question: b.question,
                        whyAskedForYou: b.starTip,
                        keyPoints: ["Situation", "Task", "Action", "Result"],
                      })
                    }
                  >
                    Practice in Mock Studio →
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          {data.history.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Past Mock Interview Sessions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {data.history.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border/70 p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{h.question}</p>
                      <p className="text-muted-foreground">
                        {h.topic} • {formatRelativeDate(h.createdAt)}
                      </p>
                    </div>
                    <Badge variant={h.score >= 75 ? "success" : "amber"}>
                      <CheckCircle2 className="h-3 w-3" /> {h.score}/100
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
