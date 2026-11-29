"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Code2, Cpu, Loader2, Sparkles, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/components/providers/app-providers";

const DEMO_PERSONAS = [
  {
    id: "ai-student",
    name: "Aarav Sharma",
    subtitle: "2nd Year B.Tech CS • AI/ML Path",
    detail: "Python (78% verified), Pandas, 12 hrs/wk, 6-day streak",
    icon: Cpu,
  },
  {
    id: "web-beginner",
    name: "Priya Nair",
    subtitle: "1st Year BCA • Full Stack Beginner",
    detail: "HTML/CSS (75% verified), JS Beginner, 8 hrs/wk",
    icon: Code2,
  },
  {
    id: "career-switcher",
    name: "Rohan Verma",
    subtitle: "B.Com Graduate • Career Switcher ('Not Sure')",
    detail: "SQL (80% verified), Data Viz, exploring roles",
    icon: UserCheck,
  },
];

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useApp();

  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload = mode === "register" ? { name, email, password } : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Authentication failed");
        return;
      }

      toast({
        title: mode === "register" ? "Welcome to PathFinder AI!" : "Welcome back!",
        description: data.onboardingCompleted
          ? "Opening your career dashboard."
          : "Let's personalise your career profile in under 2 minutes.",
      });

      router.push(data.onboardingCompleted ? "/dashboard" : "/onboarding");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (personaId: string) => {
    setDemoLoading(personaId);
    setError("");
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persona: personaId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Demo login failed");
        return;
      }
      toast({
        title: `Signed in as ${data.user.name}`,
        description: "Loaded pre-seeded progress, quizzes, and roadmap.",
      });
      router.push(personaId === "career-switcher" ? "/careers" : "/dashboard");
      router.refresh();
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-10 md:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-bold">PathFinder AI</span>
          </Link>
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            Back to home
          </Link>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Email / Password Card */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="h-full">
              <CardHeader>
                <div className="flex gap-2 rounded-xl bg-muted p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setError("");
                    }}
                    className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-colors ${
                      mode === "login"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground"
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("register");
                      setError("");
                    }}
                    className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-colors ${
                      mode === "register"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground"
                    }`}
                  >
                    Create Account
                  </button>
                </div>
                <CardTitle className="pt-4 text-2xl">
                  {mode === "register" ? "Start your career path" : "Welcome back"}
                </CardTitle>
                <CardDescription>
                  {mode === "register"
                    ? "Create a student account to unlock personalised roadmaps and AI coaching."
                    : "Sign in to continue your roadmap and track progress."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === "register" && (
                    <div className="space-y-1.5">
                      <label htmlFor="auth-name" className="text-xs font-semibold">
                        Full Name
                      </label>
                      <Input
                        id="auth-name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Ananya Gupta"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label htmlFor="auth-email" className="text-xs font-semibold">
                      Email Address
                    </label>
                    <Input
                      id="auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@college.edu"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="auth-password" className="text-xs font-semibold">
                      Password
                    </label>
                    <Input
                      id="auth-password"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                      {error}
                    </p>
                  )}

                  <Button type="submit" disabled={loading} className="w-full h-11">
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        {mode === "register" ? "Create Account & Onboard" : "Sign In"}
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          {/* One-Click Demo Personas */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
          >
            <Card className="h-full border-primary/25 bg-gradient-to-b from-primary/5 to-card">
              <CardHeader>
                <Badge className="w-fit">Instant Demo Access</Badge>
                <CardTitle className="pt-2 text-2xl">Try a Pre-Seeded Student</CardTitle>
                <CardDescription>
                  Click any persona below for one-click login—compare how PathFinder AI adapts
                  roadmaps, gap radars, and advice across profiles.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {DEMO_PERSONAS.map((persona) => {
                  const Icon = persona.icon;
                  const isBusy = demoLoading === persona.id;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      disabled={Boolean(demoLoading)}
                      onClick={() => handleDemoLogin(persona.id)}
                      className="flex w-full items-start gap-3.5 rounded-2xl border border-border bg-card p-4 text-left transition-all hover:border-primary/50 hover:shadow-soft active:scale-[0.99]"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        {isBusy ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <Icon className="h-5 w-5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-display text-sm font-bold text-foreground">
                            {persona.name}
                          </p>
                          <span className="text-xs font-semibold text-primary">Launch →</span>
                        </div>
                        <p className="text-xs font-medium text-muted-foreground">
                          {persona.subtitle}
                        </p>
                        <p className="mt-1 text-[11px] text-muted-foreground">{persona.detail}</p>
                      </div>
                    </button>
                  );
                })}
                <p className="pt-2 text-center text-[11px] text-muted-foreground">
                  Demo password for manual login: <code className="font-mono">demo1234</code>
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <AuthContent />
    </Suspense>
  );
}
