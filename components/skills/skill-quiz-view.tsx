"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AiLoader } from "@/components/shared/ai-loader";
import { AiSourceBadge } from "@/components/shared/ai-source-badge";
import { useApp } from "@/components/providers/app-providers";
import { QuizQuestion } from "@/lib/types";
import { formatRelativeDate } from "@/lib/utils";

interface QuizHistoryItem {
  id: string;
  skillArea: string;
  score: number;
  maxScore: number;
  percentage: number;
  difficultyReached: string;
  strengths: string[];
  weaknesses: string[];
  createdAt: string;
}

export function SkillQuizView() {
  const { toast } = useApp();
  const [skillAreas, setSkillAreas] = useState<string[]>([]);
  const [history, setHistory] = useState<QuizHistoryItem[]>([]);
  const [loadingInit, setLoadingInit] = useState(true);

  // Active quiz state
  const [activeArea, setActiveArea] = useState<string | null>(null);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [pool, setPool] = useState<QuizQuestion[]>([]);
  const [quizSource, setQuizSource] = useState<"ai" | "template">("template");
  const [askedIds, setAskedIds] = useState<string[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(null);
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Easy");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answers, setAnswers] = useState<
    Array<{ questionId: string; topic: string; difficulty: string; correct: boolean; selectedIndex: number }>
  >([]);
  const [timerOn, setTimerOn] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [submitting, setSubmitting] = useState(false);
  const [completedResult, setCompletedResult] = useState<{
    attempt: QuizHistoryItem;
    updatedSkill: { name: string; level: string; verifiedScore: number };
  } | null>(null);

  const loadAreas = async () => {
    setLoadingInit(true);
    try {
      const res = await fetch("/api/quiz");
      const json = await res.json();
      setSkillAreas(json.skillAreas ?? []);
      setHistory(json.history ?? []);
    } finally {
      setLoadingInit(false);
    }
  };

  useEffect(() => {
    loadAreas();
  }, []);

  // Optional per-question countdown
  useEffect(() => {
    if (!timerOn || !currentQuestion || selectedIdx !== null || completedResult) return;
    if (secondsLeft <= 0) {
      handleSelectOption(-1); // Timeout auto-reveal
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerOn, secondsLeft, currentQuestion, selectedIdx, completedResult]);

  const pickNextQuestion = (
    questionsPool: QuizQuestion[],
    usedIds: string[],
    targetDiff: "Easy" | "Medium" | "Hard"
  ): QuizQuestion | null => {
    const unused = questionsPool.filter((q) => !usedIds.includes(q.id));
    if (unused.length === 0) return null;
    const exact = unused.find((q) => q.difficulty === targetDiff);
    if (exact) return exact;
    return unused[0];
  };

  const startQuiz = async (area: string) => {
    setActiveArea(area);
    setLoadingQuiz(true);
    setCompletedResult(null);
    setAnswers([]);
    setSelectedIdx(null);
    setDifficulty("Easy");
    setSecondsLeft(45);

    try {
      const res = await fetch(`/api/quiz?skillArea=${encodeURIComponent(area)}`);
      const json = await res.json();
      const questions: QuizQuestion[] = json.questions ?? [];
      setPool(questions);
      setQuizSource(json.source ?? "template");
      const first = pickNextQuestion(questions, [], "Easy");
      setCurrentQuestion(first);
      setAskedIds(first ? [first.id] : []);
    } finally {
      setLoadingQuiz(false);
    }
  };

  const handleSelectOption = (idx: number) => {
    if (!currentQuestion || selectedIdx !== null) return;
    setSelectedIdx(idx);
    const isCorrect = idx === currentQuestion.correctIndex;
    setAnswers((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        topic: currentQuestion.topic,
        difficulty: currentQuestion.difficulty,
        correct: isCorrect,
        selectedIndex: idx,
      },
    ]);
  };

  const handleNextQuestion = async () => {
    if (!currentQuestion || !activeArea) return;
    const lastCorrect = answers[answers.length - 1]?.correct ?? false;

    // Adaptive difficulty transition
    let nextDiff: "Easy" | "Medium" | "Hard" = difficulty;
    if (lastCorrect) {
      nextDiff = difficulty === "Easy" ? "Medium" : "Hard";
    } else {
      nextDiff = difficulty === "Hard" ? "Medium" : "Easy";
    }

    const totalTarget = Math.min(8, pool.length);
    if (answers.length >= totalTarget) {
      setSubmitting(true);
      try {
        const res = await fetch("/api/quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            skillArea: activeArea,
            answers,
            difficultyReached: nextDiff,
            source: quizSource,
          }),
        });
        const data = await res.json();
        setCompletedResult(data);
        confetti({ particleCount: 65, spread: 70, origin: { y: 0.65 } });
        toast({
          title: `Verified ${data.updatedSkill.name}: ${data.updatedSkill.verifiedScore}%`,
          description: "Your Skill Gap Radar and Roadmap are updated.",
        });
        await loadAreas();
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const nextQ = pickNextQuestion(pool, askedIds, nextDiff);
    if (!nextQ) return;
    setDifficulty(nextDiff);
    setCurrentQuestion(nextQ);
    setAskedIds((prev) => [...prev, nextQ.id]);
    setSelectedIdx(null);
    setSecondsLeft(45);
  };

  if (loadingInit) {
    return <AiLoader compact messages={["Loading adaptive skill assessments…"]} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Award className="h-6 w-6 text-primary" />
            <h1 className="font-display text-2xl font-bold md:text-3xl">Adaptive Skill Assessment</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Verify your real skill level. Question difficulty adapts to your answers and updates your Gap Radar.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTimerOn((t) => !t)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium ${
              timerOn
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            Timer: {timerOn ? "45s On" : "Off"}
          </button>
          <Link href="/gap-analysis">
            <Button variant="outline">
              View Gap Analysis
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Active Quiz Runner */}
      {loadingQuiz && (
        <AiLoader
          messages={[
            `Generating adaptive ${activeArea} questions…`,
            "Calibrating Easy → Medium → Hard progression…",
          ]}
        />
      )}

      {!loadingQuiz && activeArea && completedResult && (
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
          <Card className="border-primary/30">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="success">Assessment Saved to Profile</Badge>
                <AiSourceBadge source={quizSource} />
              </div>
              <CardTitle className="pt-2 text-2xl">
                {activeArea}: {completedResult.attempt.percentage}% ({completedResult.attempt.score}/
                {completedResult.attempt.maxScore})
              </CardTitle>
              <CardDescription>
                Verified skill level updated to{" "}
                <strong className="text-foreground">
                  {completedResult.updatedSkill.level}
                </strong>{" "}
                • Peak difficulty reached: {completedResult.attempt.difficultyReached}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                  <p className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-300">
                    Strengths Observed
                  </p>
                  <ul className="mt-2 space-y-1 text-sm">
                    {completedResult.attempt.strengths.length > 0 ? (
                      completedResult.attempt.strengths.map((s) => (
                        <li key={s} className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          {s}
                        </li>
                      ))
                    ) : (
                      <li className="text-muted-foreground">Keep practicing core concepts!</li>
                    )}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                  <p className="text-xs font-bold uppercase text-amber-700 dark:text-amber-300">
                    Areas to Strengthen
                  </p>
                  <ul className="mt-2 space-y-1 text-sm">
                    {completedResult.attempt.weaknesses.length > 0 ? (
                      completedResult.attempt.weaknesses.map((w) => (
                        <li key={w} className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-amber-500" />
                          {w}
                        </li>
                      ))
                    ) : (
                      <li className="text-emerald-600 dark:text-emerald-400">
                        Zero weak topics detected in this run!
                      </li>
                    )}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/gap-analysis">
                  <Button>
                    See Updated Skill Gap Radar
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Button variant="outline" onClick={() => setActiveArea(null)}>
                  <RotateCcw className="h-4 w-4" />
                  Take Another Skill Quiz
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {!loadingQuiz && activeArea && currentQuestion && !completedResult && (
        <Card className="border-primary/25">
          <CardHeader className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge>{activeArea}</Badge>
                <Badge
                  variant={
                    currentQuestion.difficulty === "Hard"
                      ? "destructive"
                      : currentQuestion.difficulty === "Medium"
                      ? "amber"
                      : "accent"
                  }
                >
                  Adaptive Level: {currentQuestion.difficulty}
                </Badge>
                <Badge variant="outline">{currentQuestion.topic}</Badge>
              </div>
              <div className="flex items-center gap-3">
                {timerOn && (
                  <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                    {secondsLeft}s
                  </span>
                )}
                <AiSourceBadge source={quizSource} />
              </div>
            </div>

            <Progress
              value={((answers.length + (selectedIdx !== null ? 1 : 0)) / Math.min(8, pool.length)) * 100}
            />

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Question {Math.min(answers.length + (selectedIdx !== null ? 0 : 1), Math.min(8, pool.length))} of{" "}
                {Math.min(8, pool.length)}
              </span>
              <button
                type="button"
                onClick={() => setActiveArea(null)}
                className="hover:text-foreground"
              >
                Exit Quiz
              </button>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <h2 className="font-display text-lg font-bold leading-snug md:text-xl">
              {currentQuestion.question}
            </h2>

            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const answered = selectedIdx !== null;
                const isSelected = selectedIdx === idx;
                const isCorrect = idx === currentQuestion.correctIndex;

                let style = "border-border bg-background hover:border-primary/50 hover:bg-muted/40";
                if (answered) {
                  if (isCorrect) style = "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
                  else if (isSelected) style = "border-destructive bg-destructive/10 text-destructive";
                  else style = "border-border/60 bg-muted/20 opacity-60";
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left text-sm font-medium transition-all ${style}`}
                  >
                    <span>
                      <span className="mr-2.5 font-mono text-xs opacity-70">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt}
                    </span>
                    {answered && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />}
                    {answered && isSelected && !isCorrect && (
                      <XCircle className="h-4 w-4 shrink-0 text-destructive" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedIdx !== null && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-border bg-muted/40 p-4 space-y-3"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  {selectedIdx === currentQuestion.correctIndex ? "Correct!" : "Explanation"}
                </p>
                <p className="text-sm text-foreground">{currentQuestion.explanation}</p>
                <div className="flex justify-end">
                  <Button onClick={handleNextQuestion} disabled={submitting}>
                    {submitting
                      ? "Saving score…"
                      : answers.length >= Math.min(8, pool.length)
                      ? "Finish & Save Result"
                      : "Next Question"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Skill Area Picker Grid */}
      {!activeArea && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skillAreas.map((area) => {
            const latest = history.find((h) => h.skillArea === area);
            return (
              <Card key={area} className="flex flex-col justify-between hover:border-primary/40">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Badge variant={latest ? "success" : "secondary"}>
                      {latest ? `Latest: ${latest.percentage}%` : "Not assessed"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">8 Qs • Adaptive</span>
                  </div>
                  <CardTitle className="pt-2 text-base">{area}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button
                    size="sm"
                    variant={latest ? "outline" : "default"}
                    className="w-full"
                    onClick={() => startQuiz(area)}
                  >
                    <Play className="h-3.5 w-3.5" />
                    {latest ? "Retake Assessment" : "Start Quiz"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Past Attempts */}
      {history.length > 0 && !activeArea && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Assessment History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {history.map((h) => (
              <div
                key={h.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-foreground">{h.skillArea}</p>
                  <p className="text-muted-foreground">
                    {h.score}/{h.maxScore} correct • Reached {h.difficultyReached} •{" "}
                    {formatRelativeDate(h.createdAt)}
                  </p>
                </div>
                <Badge variant={h.percentage >= 75 ? "success" : "amber"}>{h.percentage}%</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
