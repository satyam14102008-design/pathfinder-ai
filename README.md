# PathFinder AI

> **From career confusion to a clear, personalised path.**

▶ **Watch the demo:** [Watch Demo Video on Google Drive](https://drive.google.com/file/d/1hbpeUM8psYB4ZkvqUYrE3B_VAebZy6E-/view?usp=sharing)

---

## Problem & Solution

Students and fresh graduates entering technology face overwhelming choice: dozens of overlapping roles, thousands of fragmented tutorials, and zero clarity on what skills they actually lack or what to build next.

**PathFinder AI** turns career confusion into measurable weekly execution in under 3 minutes:
1. **Profile & Adaptive Skill Calibration** — Captures education, interests, self-rated skills, and weekly time budget, then verifies real ability via adaptive 8-question quizzes.
2. **AI Career Matching & Gap Radar** — Ranks 12+ tech roles with personalised match explanations and plots a live skill gap radar with an overall **Role Readiness Score (0–100)**.
3. **Self-Adapting Learning Roadmap** — Generates a week-by-week plan strictly budgeted to `hours/week × timeline`, with Timeline / Weekly / Calendar views and one-click adaptive re-planning when life gets busy.
4. **Portfolio Projects, Mock Interviews & AI Mentor** — Recommends 72+ role-aligned projects, evaluates mock interview answers with model feedback, and provides a context-aware floating AI Career Mentor on every screen.

---

## Screenshots

| Landing & Demo Switcher | Progress Tracking Dashboard |
| --- | --- |
| *Add screenshot: `docs/screenshots/landing.png`* | *Add screenshot: `docs/screenshots/dashboard.png`* |

| Skill Gap Radar & What-If Simulator | Adaptive Learning Roadmap |
| --- | --- |
| *Add screenshot: `docs/screenshots/gap-analysis.png`* | *Add screenshot: `docs/screenshots/roadmap.png`* |

---

## Feature Checklist (Hackathon Deliverables)

- **Multi-Step Onboarding (`/onboarding`)**: 5-step animated wizard (Education, Interests, Searchable Skills + Level controls, Goal / "Not sure" + Hours & Timeline, Review) with auto-save per step.
- **Career Exploration (`/careers`)**: 12 curated tech roles (AI/ML Engineer, Data Scientist, Data Analyst, Full Stack, Frontend, Backend, Mobile, DevOps/Cloud, Cybersecurity, UI/UX Designer, QA/SDET, Game Dev) with India & Global salary ranges, AI match %, side-by-side comparison table, and "Not sure?" career compass guidance.
- **Adaptive Skill Assessment (`/skills`)**: 12 skill areas with AI-generated MCQs + 72-question deterministic fallback bank, adaptive Easy → Medium → Hard progression, optional timer, instant explanations, and verified profile score updates.
- **AI Skill Gap Analysis (`/gap-analysis`)**: Recharts radar chart (current vs required), animated Role Readiness ring, priority-sorted gap cards, "How AI personalised this" panel, and interactive What-If timeline simulator.
- **Personalised Learning Roadmap (`/roadmap`)**: Time-validated phases & tasks, Timeline / Weekly / Calendar views, checkable tasks with confetti + XP, verified free external resources, and adaptive **"Re-plan my roadmap"** with change diff.
- **Project Recommendations (`/projects`)**: 6 curated builds per role + AI-generated tailored ideas, difficulty/impact tags, milestone checklists, GitHub repo URL completion tracking.
- **Progress Dashboard (`/dashboard`)**: AI Today's Focus card, Reality Check candid assessment, Role Readiness ring, 7-day learning hours chart, 14-day consistency heatmap, skill trajectory chart, badges, and weekly AI progress summary.
- **Opportunity Prep (`/interview-prep`)**: Gap-targeted technical questions, STAR behavioral tips, interactive AI Mock Interview scorer with saved history, and persistent Portfolio/Resume Readiness checklist.
- **AI Career Mentor (Floating Widget)**: Context-aware chat across every page with suggested prompts and clickable actions (`add_task`, `replan_roadmap`, `open_page`).

---

## Architecture

```mermaid
flowchart LR
    UI["Next.js App Router UI<br/>(Tailwind + Framer Motion + Recharts)"] --> API["Next.js API Routes<br/>(/api/auth, /api/careers, /api/quiz, /api/roadmap...)"]
    API --> AUTH["JWT Cookie Auth<br/>(jose + bcryptjs)"]
    API --> AI["lib/ai Engine<br/>(Structured JSON + Zod Validation)"]
    AI -->|GEMINI_API_KEY present| GEM["Google Gemini 2.5 Flash<br/>(@google/genai)"]
    AI -->|No key / retry fails| FALLBACK["Deterministic Rule Engine<br/>(lib/ai/fallback.ts)"]
    AI --> CACHE["AiCache Table<br/>(SQLite via Prisma)"]
    API --> DB["SQLite Database<br/>(Prisma ORM)"]
```

---

## Tech Stack & External Services

| Category | Tool / Service / Model | Purpose |
| --- | --- | --- |
| Framework | Next.js 15 (App Router) + TypeScript | Full-stack React UI & API routes |
| Styling & Motion | Tailwind CSS + Framer Motion + Lucide Icons | Responsive light/dark UI & micro-interactions |
| Data Visualization | Recharts + `canvas-confetti` | Radar charts, area/bar charts, milestone celebrations |
| Database & ORM | SQLite + Prisma ORM (`prisma@^6`) | Zero-setup relational persistence & caching |
| Authentication | `bcryptjs` + `jose` (HS256 HttpOnly JWT) | Email/password auth + one-click demo switcher |
| AI Model & SDK | Google Gemini (`gemini-3.8-flash`) via `@google/genai` | Career matching, gap narrative, roadmaps, quiz & interview scoring |
| Schema Validation | Zod (`zod`) | Strict JSON output validation for every AI call |

---

## How the AI Fallback Works

Every AI function in `lib/ai/index.ts` follows a strict reliability pipeline:
1. Checks the SQLite `AiCache` table to avoid redundant calls and speed up responses.
2. When `GEMINI_API_KEY` is configured in `.env`, sends the student's live profile context to `gemini-3.8-flash` requesting strict JSON, validates the response with **Zod**, and retries once on parse/validation errors.
3. If no API key is set or a request fails/times out, seamlessly falls back to `lib/ai/fallback.ts` — a deterministic rule-based career-matching engine driven by weighted role matrices, quiz scores, and verified resource maps.
4. UI components visibly indicate output provenance with subtle **AI-generated** vs **Smart template** badges plus an expandable **"How AI personalised this"** panel.

---

## Quick Setup (Single Command)

```bash
cp .env.example .env
npm install && npx prisma migrate dev && npm run seed && npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **Try Demo Account** (or visit `/auth` to switch between all 3 pre-seeded personas).

> Optional: Set `GEMINI_API_KEY="your-key"` in `.env` to enable live Gemini 3.8 Flash generation. The app runs 100% end-to-end even without an API key.

---

## Demo Credentials

All demo accounts share the password **`demo1234`** (or use one-click buttons on `/` and `/auth`):

| Persona | Email | Profile Summary |
| --- | --- | --- |
| **Aarav Sharma** | `aarav@demo.pathfinder.ai` | 2nd-Year B.Tech CS • AI/ML Engineer path • 12 hrs/wk • 6-day streak |
| **Priya Nair** | `priya@demo.pathfinder.ai` | 1st-Year BCA • Full Stack beginner • 8 hrs/wk |
| **Rohan Verma** | `rohan@demo.pathfinder.ai` | B.Com Career Switcher • `"Not sure"` mode exploring Data & Cloud |

---

## Future Scope

- Real-time GitHub repository analysis to auto-verify project code quality and update skill scores.
- Streaming token responses for the AI Career Mentor and voice-enabled mock interviews.
- Peer cohort study rooms and mentor-verified portfolio endorsements.
