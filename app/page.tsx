import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  FolderGit2,
  Map,
  MessageSquare,
  Radar,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { LandingDemoButton } from "@/components/landing/landing-demo-button";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight">
              PathFinder <span className="text-primary">AI</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            <a href="#how-it-works" className="hover:text-foreground">
              How it works
            </a>
            <a href="#features" className="hover:text-foreground">
              Features
            </a>
            <a href="#personas" className="hover:text-foreground">
              Demo Personas
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/auth"
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              Sign in
            </Link>
            <Link
              href="/auth?mode=register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              Start free
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-primary/15 via-accent/15 to-amber-500/10 blur-3xl"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:px-6 md:py-24">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Built for Students & Fresh Tech Graduates
            </div>

            <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              From career confusion to a{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                clear, personalised path.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Stop guessing which tech role fits or watching random tutorials. PathFinder AI
              assesses your real skills, exposes exact role gaps, builds a week-by-week roadmap
              around your schedule, and coaches you to job-ready confidence.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <LandingDemoButton />
              <Link
                href="/auth?mode=register"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-border bg-card px-6 text-sm font-semibold text-foreground shadow-sm hover:bg-muted"
              >
                Start free onboarding
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                12+ Curated Tech Roles
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Adaptive Skill Quizzes
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Gemini AI + Deterministic Fallback
              </span>
            </div>
          </div>

          {/* Product Visual Preview Card */}
          <div className="relative">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-elevated">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Live Student Snapshot — Aarav Sharma
                  </p>
                  <h2 className="font-display text-lg font-bold">
                    AI / ML Engineer Path
                  </h2>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  91% Career Match
                </span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-muted/60 p-3.5">
                  <p className="text-[11px] font-medium text-muted-foreground">Role Readiness</p>
                  <p className="mt-1 font-display text-2xl font-bold text-primary">68%</p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400">+12% this week</p>
                </div>
                <div className="rounded-2xl bg-muted/60 p-3.5">
                  <p className="text-[11px] font-medium text-muted-foreground">Weekly Pace</p>
                  <p className="mt-1 font-display text-2xl font-bold">12h</p>
                  <p className="text-[11px] text-muted-foreground">12-week plan</p>
                </div>
                <div className="rounded-2xl bg-muted/60 p-3.5">
                  <p className="text-[11px] font-medium text-muted-foreground">Study Streak</p>
                  <p className="mt-1 font-display text-2xl font-bold text-amber-500">6d 🔥</p>
                  <p className="text-[11px] text-muted-foreground">420 XP earned</p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Top Identified Skill Gaps
                </p>
                {[
                  { skill: "Machine Learning", curr: 35, req: 80, tag: "Critical" },
                  { skill: "Deep Learning", curr: 15, req: 70, tag: "Critical" },
                  { skill: "Python (Verified)", curr: 78, req: 85, tag: "On Track" },
                ].map((row) => (
                  <div key={row.skill} className="rounded-xl border border-border/80 bg-background/60 p-3">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span>{row.skill}</span>
                      <span className="text-muted-foreground">
                        {row.curr}% / {row.req}% target
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                        style={{ width: `${row.curr}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight">
            Clarity in under 3 minutes
          </h2>
          <p className="mt-2 text-muted-foreground">
            Three structured steps turn scattered interests into a measurable weekly execution plan.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Profile & Skill Calibration",
              desc: "Share your degree, interests, current skills, and weekly hours—then verify strengths with an adaptive 8-question skill quiz.",
              icon: Award,
            },
            {
              step: "02",
              title: "AI Role Match & Gap Radar",
              desc: "Compare your verified scores against 12+ real tech roles on a visual radar chart with an honest Role Readiness Score.",
              icon: Radar,
            },
            {
              step: "03",
              title: "Adaptive Roadmap & Projects",
              desc: "Follow a time-budgeted weekly plan, build portfolio-worthy projects, and practice mock interviews with your AI Career Mentor.",
              icon: Map,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-border bg-card p-6 shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-primary">STEP {item.step}</span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Feature Highlights */}
      <section id="features" className="border-t border-border/60 bg-muted/30 py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight">
              Everything required to go from learner to hireable
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Compass,
                title: "Career Match & Side-by-Side Compare",
                desc: "Explore 12+ tech roles with India & global salary bands, demand outlook, and a 'Not Sure?' advisor mode.",
              },
              {
                icon: Radar,
                title: "Skill Gap Radar & What-If Simulator",
                desc: "See exact skill gaps vs entry-level expectations and simulate how extra weekly hours accelerate your timeline.",
              },
              {
                icon: Map,
                title: "Self-Adapting Learning Roadmap",
                desc: "Fell behind or got busier? Click 'Re-plan my roadmap' to dynamically rebalance remaining weeks with a clear diff.",
              },
              {
                icon: FolderGit2,
                title: "72+ Role-Matched Portfolio Projects",
                desc: "Step-by-step milestones, tech stack guides, and GitHub completion tracking built for recruiter proof.",
              },
              {
                icon: TrendingUp,
                title: "Reality Check & Readiness Score",
                desc: "Candid assessment of how close you are to entry-level hiring and the single highest-leverage next step.",
              },
              {
                icon: MessageSquare,
                title: "Context-Aware AI Career Mentor",
                desc: "Available on every page—knows your verified quiz scores, active tasks, and can add sprints directly to your roadmap.",
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-border bg-card p-6 shadow-soft"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold">{f.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Demo Personas Banner */}
      <section id="personas" className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-accent/10 p-8 md:p-12">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                <ShieldCheck className="h-4 w-4" />
                Zero-Setup Hackathon Evaluation
              </div>
              <h2 className="font-display text-2xl font-bold md:text-3xl">
                Jump straight in with 3 realistic student personas
              </h2>
              <p className="text-sm text-muted-foreground md:text-base">
                Test Aarav (2nd-year CS targeting AI/ML), Priya (beginner web developer), or
                Rohan (career switcher exploring paths)—every chart, quiz, and roadmap updates live.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <LandingDemoButton />
              <Link
                href="/auth"
                className="inline-flex h-12 items-center rounded-xl border border-border bg-card px-5 text-sm font-semibold hover:bg-muted"
              >
                Choose Persona
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
