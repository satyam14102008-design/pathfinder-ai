import { CareerRoleDTO } from "@/lib/types";

export const INTEREST_CATEGORIES = [
  "AI & Machine Learning",
  "Web Development",
  "Mobile Apps",
  "Cloud & DevOps",
  "Cybersecurity",
  "Data & Analytics",
  "UI/UX Design",
  "Game Development",
  "QA & Automation",
  "Blockchain & Web3",
  "Embedded & IoT",
  "Product & Systems",
] as const;

export const MASTER_SKILLS = [
  "Python",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "HTML & CSS",
  "SQL & Databases",
  "Data Structures & Algorithms",
  "Machine Learning",
  "Deep Learning",
  "Statistics & Probability",
  "Data Visualization",
  "Pandas & NumPy",
  "Git & GitHub",
  "Docker & Containers",
  "Cloud (AWS/GCP)",
  "Linux & Networking",
  "Cybersecurity Fundamentals",
  "UI/UX & Figma",
  "React Native / Flutter",
  "Testing & QA Automation",
  "C# / Unity",
  "REST & GraphQL APIs",
  "System Design",
] as const;

export const CAREER_ROLES: CareerRoleDTO[] = [
  {
    slug: "ai-ml-engineer",
    title: "AI / ML Engineer",
    category: "AI & Machine Learning",
    tagline: "Build intelligent systems, train predictive models, and deploy LLM-powered applications.",
    description:
      "AI/ML Engineers bridge data science and software engineering. You design machine learning pipelines, fine-tune neural networks and foundation models, evaluate model accuracy, and ship scalable AI features into production.",
    salaryIndia: "₹8L – ₹24L / yr",
    salaryGlobal: "$110k – $175k / yr",
    demandLevel: "Very High",
    difficulty: "Advanced",
    typicalDay:
      "Cleaning training datasets, running experiments in PyTorch or scikit-learn, evaluating LLM prompts or RAG accuracy, and containerizing inference endpoints.",
    growthOutlook: "+34% projected growth over 5 years; massive demand across startups and enterprise AI teams.",
    requiredSkills: [
      { name: "Python", weight: 10, targetLevel: 85, category: "Programming" },
      { name: "Machine Learning", weight: 10, targetLevel: 80, category: "AI Core" },
      { name: "Statistics & Probability", weight: 8, targetLevel: 75, category: "Math" },
      { name: "Pandas & NumPy", weight: 8, targetLevel: 80, category: "Data" },
      { name: "Deep Learning", weight: 8, targetLevel: 70, category: "AI Core" },
      { name: "SQL & Databases", weight: 6, targetLevel: 65, category: "Data" },
      { name: "Docker & Containers", weight: 6, targetLevel: 60, category: "Deployment" },
    ],
    interviewTopics: [
      {
        topic: "Supervised & Unsupervised Learning",
        difficulty: "Medium",
        sampleQuestions: [
          "Explain the bias-variance tradeoff with a real training scenario.",
          "How do you handle severe class imbalance in a fraud detection dataset?",
        ],
      },
      {
        topic: "Deep Learning & LLMs",
        difficulty: "Hard",
        sampleQuestions: [
          "How does Retrieval-Augmented Generation (RAG) reduce hallucinations?",
          "Why do vanishing gradients happen and how do residual connections help?",
        ],
      },
      {
        topic: "MLOps & Model Evaluation",
        difficulty: "Medium",
        sampleQuestions: [
          "When would you choose Precision-Recall AUC over ROC-AUC?",
          "How do you detect data drift after deploying a model to production?",
        ],
      },
    ],
    behavioralQuestions: [
      "Tell me about a time your model underperformed in validation. How did you diagnose it?",
      "Describe how you explained a complex technical metric to a non-technical teammate.",
    ],
    resumeChecklist: [
      "2+ end-to-end ML or LLM projects with live demo or reproducible notebooks",
      "Quantified model metrics (e.g., F1 score, latency reduction, RMSE) on resume",
      "Clean GitHub repos with requirements.txt, README, and architecture diagram",
      "Demonstrated data preprocessing + deployment (FastAPI/Streamlit/Docker)",
    ],
  },
  {
    slug: "data-scientist",
    title: "Data Scientist",
    category: "Data & Analytics",
    tagline: "Turn messy real-world data into predictive insights, experiments, and business decisions.",
    description:
      "Data Scientists combine statistical rigor, machine learning, and storytelling to uncover patterns, design A/B experiments, forecast trends, and guide high-stakes product decisions.",
    salaryIndia: "₹7L – ₹20L / yr",
    salaryGlobal: "$105k – $160k / yr",
    demandLevel: "Very High",
    difficulty: "Intermediate",
    typicalDay:
      "Writing complex SQL queries, exploring distributions in notebooks, running hypothesis tests on product experiments, and presenting findings to stakeholders.",
    growthOutlook: "+28% projected growth as companies invest in experimentation and predictive analytics.",
    requiredSkills: [
      { name: "Python", weight: 9, targetLevel: 80, category: "Programming" },
      { name: "Statistics & Probability", weight: 10, targetLevel: 85, category: "Math" },
      { name: "SQL & Databases", weight: 9, targetLevel: 80, category: "Data" },
      { name: "Pandas & NumPy", weight: 9, targetLevel: 85, category: "Data" },
      { name: "Machine Learning", weight: 8, targetLevel: 75, category: "AI Core" },
      { name: "Data Visualization", weight: 7, targetLevel: 75, category: "Communication" },
    ],
    interviewTopics: [
      {
        topic: "Experimentation & A/B Testing",
        difficulty: "Medium",
        sampleQuestions: [
          "How do you determine sample size and statistical power before launching an A/B test?",
          "What is peeking problem in hypothesis testing and how do you avoid it?",
        ],
      },
      {
        topic: "SQL & Feature Engineering",
        difficulty: "Medium",
        sampleQuestions: [
          "Write a SQL query using window functions to calculate 7-day rolling retention.",
          "How do you encode high-cardinality categorical variables safely?",
        ],
      },
    ],
    behavioralQuestions: [
      "Describe an insight you uncovered that contradicted team intuition.",
      "How do you prioritize between model accuracy and interpretability?",
    ],
    resumeChecklist: [
      "At least 2 domain case studies showing business impact, not just accuracy",
      "SQL + Python + visualization stack clearly highlighted",
      "A/B testing or statistical inference project included",
      "Interactive dashboard or notebook storytelling link",
    ],
  },
  {
    slug: "data-analyst",
    title: "Data Analyst",
    category: "Data & Analytics",
    tagline: "Analyze business metrics, build executive dashboards, and answer critical product questions.",
    description:
      "Data Analysts transform raw operational data into clear dashboards, KPI reports, and actionable recommendations that help teams understand customer behavior and growth.",
    salaryIndia: "₹4.5L – ₹12L / yr",
    salaryGlobal: "$70k – $110k / yr",
    demandLevel: "High",
    difficulty: "Beginner-Friendly",
    typicalDay:
      "Writing SQL joins and aggregations, cleaning CSV/warehouse tables, building interactive charts, and investigating sudden drops or spikes in conversion funnels.",
    growthOutlook: "+23% steady demand across fintech, SaaS, e-commerce, and healthcare.",
    requiredSkills: [
      { name: "SQL & Databases", weight: 10, targetLevel: 85, category: "Data" },
      { name: "Data Visualization", weight: 10, targetLevel: 85, category: "Communication" },
      { name: "Pandas & NumPy", weight: 8, targetLevel: 70, category: "Data" },
      { name: "Statistics & Probability", weight: 7, targetLevel: 65, category: "Math" },
      { name: "Python", weight: 7, targetLevel: 65, category: "Programming" },
      { name: "Git & GitHub", weight: 4, targetLevel: 50, category: "Tooling" },
    ],
    interviewTopics: [
      {
        topic: "SQL Aggregations & Joins",
        difficulty: "Easy",
        sampleQuestions: [
          "Explain the difference between LEFT JOIN and INNER JOIN with duplicate keys.",
          "How do CTEs improve readability compared to nested subqueries?",
        ],
      },
      {
        topic: "KPI Design & Funnel Analysis",
        difficulty: "Medium",
        sampleQuestions: [
          "If daily active users drop 15% on Tuesday, what steps do you take to investigate?",
        ],
      },
    ],
    behavioralQuestions: [
      "Tell me about a messy dataset you cleaned and how you validated data quality.",
    ],
    resumeChecklist: [
      "3+ analytical case studies using real public datasets (Kaggle/Maven)",
      "Clear dashboard screenshots or live Tableau/PowerBI/Streamlit links",
      "SQL window functions and cohort analysis showcased",
    ],
  },
  {
    slug: "full-stack-developer",
    title: "Full Stack Developer",
    category: "Web Development",
    tagline: "Design and ship complete web applications from polished UI to scalable APIs and databases.",
    description:
      "Full Stack Developers own features end-to-end—crafting responsive React/Next.js frontends, designing REST or GraphQL APIs, modeling relational databases, and deploying to the cloud.",
    salaryIndia: "₹6L – ₹18L / yr",
    salaryGlobal: "$95k – $150k / yr",
    demandLevel: "Very High",
    difficulty: "Intermediate",
    typicalDay:
      "Building reusable UI components, writing authenticated backend endpoints, optimizing database queries, reviewing PRs, and fixing production edge cases.",
    growthOutlook: "+26% growth; consistently the most sought-after early-career software engineering role.",
    requiredSkills: [
      { name: "TypeScript", weight: 9, targetLevel: 75, category: "Programming" },
      { name: "React", weight: 9, targetLevel: 80, category: "Frontend" },
      { name: "Next.js", weight: 8, targetLevel: 75, category: "Frontend" },
      { name: "Node.js", weight: 8, targetLevel: 75, category: "Backend" },
      { name: "SQL & Databases", weight: 8, targetLevel: 75, category: "Data" },
      { name: "REST & GraphQL APIs", weight: 8, targetLevel: 75, category: "Backend" },
      { name: "Git & GitHub", weight: 7, targetLevel: 75, category: "Tooling" },
    ],
    interviewTopics: [
      {
        topic: "Frontend State & Rendering",
        difficulty: "Medium",
        sampleQuestions: [
          "Compare Server Components and Client Components in Next.js App Router.",
          "How do you prevent unnecessary re-renders in a large React dashboard?",
        ],
      },
      {
        topic: "Backend & Database Architecture",
        difficulty: "Medium",
        sampleQuestions: [
          "How does JWT authentication compare to server-side sessions?",
          "How do database indexes speed up reads, and what is the write tradeoff?",
        ],
      },
    ],
    behavioralQuestions: [
      "Describe a challenging bug across frontend and backend and how you traced it.",
      "How do you balance shipping quickly with keeping code maintainable?",
    ],
    resumeChecklist: [
      "2+ deployed full-stack apps with live URLs and GitHub source code",
      "Authentication, database persistence, and responsive UI clearly demonstrated",
      "Automated tests or CI workflow on at least one flagship project",
    ],
  },
  {
    slug: "frontend-developer",
    title: "Frontend Developer",
    category: "Web Development",
    tagline: "Craft fast, accessible, interactive user interfaces that delight users on every screen.",
    description:
      "Frontend Engineers specialize in modern web interfaces—combining React, TypeScript, CSS architecture, state management, accessibility, and performance optimization.",
    salaryIndia: "₹5L – ₹16L / yr",
    salaryGlobal: "$85k – $140k / yr",
    demandLevel: "High",
    difficulty: "Beginner-Friendly",
    typicalDay:
      "Translating Figma designs into responsive components, managing async data fetching, improving Core Web Vitals, and polishing animations and accessibility.",
    growthOutlook: "+21% steady demand as web applications replace legacy desktop software.",
    requiredSkills: [
      { name: "HTML & CSS", weight: 10, targetLevel: 85, category: "Frontend" },
      { name: "JavaScript", weight: 10, targetLevel: 85, category: "Programming" },
      { name: "React", weight: 9, targetLevel: 80, category: "Frontend" },
      { name: "TypeScript", weight: 8, targetLevel: 75, category: "Programming" },
      { name: "Next.js", weight: 7, targetLevel: 70, category: "Frontend" },
      { name: "UI/UX & Figma", weight: 6, targetLevel: 65, category: "Design" },
      { name: "Git & GitHub", weight: 6, targetLevel: 70, category: "Tooling" },
    ],
    interviewTopics: [
      {
        topic: "JavaScript Core & Browser",
        difficulty: "Medium",
        sampleQuestions: [
          "Explain the JavaScript event loop, microtasks, and macrotasks.",
          "What is closure, and where does it show up in React hooks?",
        ],
      },
      {
        topic: "Accessibility & Performance",
        difficulty: "Medium",
        sampleQuestions: [
          "How do you make a custom modal keyboard-accessible and screen-reader friendly?",
        ],
      },
    ],
    behavioralQuestions: [
      "Tell me about a UI interaction you refined based on user feedback.",
    ],
    resumeChecklist: [
      "3+ live interactive web apps with mobile responsiveness verified",
      "Clean component design and Lighthouse performance >= 90",
      "Demonstrated state management and API integration",
    ],
  },
  {
    slug: "backend-developer",
    title: "Backend Developer",
    category: "Web Development",
    tagline: "Architect reliable APIs, distributed workflows, databases, and high-throughput services.",
    description:
      "Backend Developers build the engine behind every application: APIs, authentication, caching, message queues, database schemas, and fault-tolerant microservices.",
    salaryIndia: "₹6L – ₹20L / yr",
    salaryGlobal: "$100k – $155k / yr",
    demandLevel: "Very High",
    difficulty: "Intermediate",
    typicalDay:
      "Designing API contracts, tuning slow SQL queries, implementing rate limiting and background jobs, and writing integration tests.",
    growthOutlook: "+25% growth with surging cloud-native and AI backend workloads.",
    requiredSkills: [
      { name: "Node.js", weight: 9, targetLevel: 80, category: "Backend" },
      { name: "Python", weight: 8, targetLevel: 75, category: "Programming" },
      { name: "SQL & Databases", weight: 10, targetLevel: 85, category: "Data" },
      { name: "REST & GraphQL APIs", weight: 9, targetLevel: 85, category: "Backend" },
      { name: "Data Structures & Algorithms", weight: 8, targetLevel: 75, category: "CS Core" },
      { name: "Docker & Containers", weight: 7, targetLevel: 70, category: "Deployment" },
      { name: "System Design", weight: 7, targetLevel: 65, category: "Architecture" },
    ],
    interviewTopics: [
      {
        topic: "API Design & Concurrency",
        difficulty: "Medium",
        sampleQuestions: [
          "How do you design an idempotent payment API endpoint?",
          "How does Redis caching work, and how do you handle cache invalidation?",
        ],
      },
      {
        topic: "System Design Basics",
        difficulty: "Hard",
        sampleQuestions: [
          "Design a scalable URL shortener handling 10,000 requests/second.",
        ],
      },
    ],
    behavioralQuestions: [
      "Tell me about an outage or performance bottleneck you helped resolve.",
    ],
    resumeChecklist: [
      "API documentation (OpenAPI/Swagger) and load/unit test results",
      "Database schema design + caching or queue implementation",
      "Dockerized deployment with clear README",
    ],
  },
  {
    slug: "mobile-developer",
    title: "Mobile App Developer",
    category: "Mobile Apps",
    tagline: "Create smooth, offline-capable iOS and Android apps loved by millions on the go.",
    description:
      "Mobile Developers build cross-platform (React Native, Flutter) or native mobile experiences with smooth gestures, local storage, push notifications, and native device APIs.",
    salaryIndia: "₹5.5L – ₹17L / yr",
    salaryGlobal: "$95k – $145k / yr",
    demandLevel: "High",
    difficulty: "Intermediate",
    typicalDay:
      "Implementing mobile screens, debugging navigation stacks, optimizing 60fps animations, and testing builds across iOS and Android viewports.",
    growthOutlook: "+22% growth driven by mobile-first consumer and fintech markets.",
    requiredSkills: [
      { name: "React Native / Flutter", weight: 10, targetLevel: 80, category: "Mobile" },
      { name: "TypeScript", weight: 8, targetLevel: 75, category: "Programming" },
      { name: "JavaScript", weight: 8, targetLevel: 75, category: "Programming" },
      { name: "REST & GraphQL APIs", weight: 8, targetLevel: 75, category: "Backend" },
      { name: "UI/UX & Figma", weight: 6, targetLevel: 65, category: "Design" },
      { name: "Git & GitHub", weight: 6, targetLevel: 70, category: "Tooling" },
    ],
    interviewTopics: [
      {
        topic: "Mobile Architecture & Performance",
        difficulty: "Medium",
        sampleQuestions: [
          "How do you optimize long scrolling lists in React Native or Flutter?",
          "How do you implement offline-first sync on flaky mobile networks?",
        ],
      },
    ],
    behavioralQuestions: [
      "Describe a tricky device-specific bug you reproduced and fixed.",
    ],
    resumeChecklist: [
      "2+ mobile apps with demo videos/GIFs or Expo/Play Store links",
      "Offline caching, authentication, and push/local notifications shown",
    ],
  },
  {
    slug: "devops-cloud-engineer",
    title: "DevOps & Cloud Engineer",
    category: "Cloud & DevOps",
    tagline: "Automate CI/CD pipelines, orchestrate containers, and keep cloud infrastructure rock-solid.",
    description:
      "DevOps and Cloud Engineers bridge development and operations—building Infrastructure as Code, CI/CD automation, Kubernetes clusters, observability dashboards, and zero-downtime deployments.",
    salaryIndia: "₹7L – ₹22L / yr",
    salaryGlobal: "$110k – $165k / yr",
    demandLevel: "Very High",
    difficulty: "Intermediate",
    typicalDay:
      "Writing Terraform modules and GitHub Actions workflows, troubleshooting Docker/Kubernetes pods, tuning auto-scaling, and monitoring latency alerts.",
    growthOutlook: "+30% growth as cloud spend optimization and AI infra scale rapidly.",
    requiredSkills: [
      { name: "Linux & Networking", weight: 10, targetLevel: 85, category: "Systems" },
      { name: "Docker & Containers", weight: 10, targetLevel: 85, category: "Infrastructure" },
      { name: "Cloud (AWS/GCP)", weight: 10, targetLevel: 80, category: "Cloud" },
      { name: "Python", weight: 7, targetLevel: 65, category: "Automation" },
      { name: "Git & GitHub", weight: 8, targetLevel: 80, category: "Tooling" },
      { name: "System Design", weight: 7, targetLevel: 70, category: "Architecture" },
    ],
    interviewTopics: [
      {
        topic: "Containers, Networking & CI/CD",
        difficulty: "Medium",
        sampleQuestions: [
          "What happens step by step when a user types a URL and hits a load balancer?",
          "Compare Docker images vs containers, and explain multi-stage builds.",
        ],
      },
    ],
    behavioralQuestions: [
      "Describe a manual workflow you automated and how much time it saved.",
    ],
    resumeChecklist: [
      "CI/CD pipeline + Dockerized app deployed to AWS/GCP/Render",
      "Infrastructure as Code (Terraform) repo with architecture diagram",
      "Monitoring/logging setup (Prometheus/Grafana or CloudWatch)",
    ],
  },
  {
    slug: "cybersecurity-analyst",
    title: "Cybersecurity Analyst",
    category: "Cybersecurity",
    tagline: "Defend applications, networks, and cloud assets against modern security threats.",
    description:
      "Cybersecurity Analysts hunt vulnerabilities, monitor SIEM alerts, conduct web/API penetration testing, harden cloud IAM policies, and respond to security incidents.",
    salaryIndia: "₹5.5L – ₹18L / yr",
    salaryGlobal: "$95k – $150k / yr",
    demandLevel: "Very High",
    difficulty: "Intermediate",
    typicalDay:
      "Analyzing suspicious network logs, auditing web apps for OWASP Top 10 flaws, writing Python triage scripts, and documenting remediation steps.",
    growthOutlook: "+32% projected growth—severe global talent shortage in application and cloud security.",
    requiredSkills: [
      { name: "Cybersecurity Fundamentals", weight: 10, targetLevel: 85, category: "Security" },
      { name: "Linux & Networking", weight: 10, targetLevel: 85, category: "Systems" },
      { name: "Python", weight: 7, targetLevel: 65, category: "Automation" },
      { name: "Cloud (AWS/GCP)", weight: 7, targetLevel: 65, category: "Cloud" },
      { name: "REST & GraphQL APIs", weight: 6, targetLevel: 60, category: "Web" },
      { name: "SQL & Databases", weight: 6, targetLevel: 60, category: "Data" },
    ],
    interviewTopics: [
      {
        topic: "OWASP Top 10 & Network Defense",
        difficulty: "Medium",
        sampleQuestions: [
          "How do you prevent SQL Injection and Cross-Site Scripting (XSS)?",
          "Explain the difference between symmetric and asymmetric encryption.",
        ],
      },
    ],
    behavioralQuestions: [
      "Walk through how you approached a CTF challenge or vulnerability write-up.",
    ],
    resumeChecklist: [
      "TryHackMe / Hack The Box profile or documented CTF write-ups",
      "Hands-on security scanner or log analyzer project on GitHub",
      "Clear understanding of OWASP Top 10 and TCP/IP fundamentals",
    ],
  },
  {
    slug: "ui-ux-designer",
    title: "UI/UX Product Designer",
    category: "UI/UX Design",
    tagline: "Design intuitive, human-centered digital products backed by user research and craft.",
    description:
      "UI/UX Designers bridge user empathy and visual craft—conducting user interviews, mapping flows, building Figma design systems, prototyping interactions, and collaborating with engineers.",
    salaryIndia: "₹5L – ₹16L / yr",
    salaryGlobal: "$85k – $135k / yr",
    demandLevel: "High",
    difficulty: "Beginner-Friendly",
    typicalDay:
      "Sketching wireframes, building interactive Figma prototypes, running 5-user usability tests, and handing off design tokens to frontend engineers.",
    growthOutlook: "+19% steady demand as product differentiation shifts to user experience.",
    requiredSkills: [
      { name: "UI/UX & Figma", weight: 10, targetLevel: 90, category: "Design" },
      { name: "HTML & CSS", weight: 7, targetLevel: 65, category: "Frontend" },
      { name: "Data Visualization", weight: 6, targetLevel: 60, category: "Communication" },
      { name: "JavaScript", weight: 4, targetLevel: 45, category: "Tech Literacy" },
      { name: "Git & GitHub", weight: 4, targetLevel: 40, category: "Collaboration" },
    ],
    interviewTopics: [
      {
        topic: "Product Thinking & Usability",
        difficulty: "Medium",
        sampleQuestions: [
          "Walk through a product you redesigned and how you validated the improvement.",
          "How do you design an onboarding flow that reduces drop-off?",
        ],
      },
    ],
    behavioralQuestions: [
      "How do you handle conflicting feedback between a PM and engineering?",
    ],
    resumeChecklist: [
      "3 deep case studies showing problem, research, iterations, and measurable outcomes",
      "Figma component library / design system showcase",
      "Accessibility (contrast, typography, keyboard flows) documented",
    ],
  },
  {
    slug: "qa-sdet-engineer",
    title: "QA / SDET Engineer",
    category: "QA & Automation",
    tagline: "Guarantee software reliability through automated test frameworks, CI checks, and quality engineering.",
    description:
      "Software Development Engineers in Test (SDETs) write automated end-to-end, API, and performance test suites using Playwright, Cypress, or Selenium integrated directly into CI/CD pipelines.",
    salaryIndia: "₹5L – ₹15L / yr",
    salaryGlobal: "$85k – $130k / yr",
    demandLevel: "High",
    difficulty: "Beginner-Friendly",
    typicalDay:
      "Writing Playwright/API test specs, triaging flaky CI failures, designing test matrices for new features, and running load tests before releases.",
    growthOutlook: "+20% demand as fast-shipping AI and SaaS teams rely on automated quality gates.",
    requiredSkills: [
      { name: "Testing & QA Automation", weight: 10, targetLevel: 85, category: "Quality" },
      { name: "JavaScript", weight: 8, targetLevel: 75, category: "Programming" },
      { name: "Python", weight: 7, targetLevel: 70, category: "Programming" },
      { name: "REST & GraphQL APIs", weight: 8, targetLevel: 75, category: "Backend" },
      { name: "Git & GitHub", weight: 7, targetLevel: 70, category: "Tooling" },
      { name: "SQL & Databases", weight: 6, targetLevel: 60, category: "Data" },
    ],
    interviewTopics: [
      {
        topic: "Test Strategy & Automation",
        difficulty: "Medium",
        sampleQuestions: [
          "Explain the Testing Pyramid and how you split unit, API, and E2E tests.",
          "How do you eliminate flakiness in browser automation tests?",
        ],
      },
    ],
    behavioralQuestions: [
      "Tell me about a critical edge case you caught before release.",
    ],
    resumeChecklist: [
      "Playwright or Cypress E2E suite running in GitHub Actions",
      "API contract/regression test repo with clear reporting",
    ],
  },
  {
    slug: "game-developer",
    title: "Game Developer",
    category: "Game Development",
    tagline: "Blend math, physics, shaders, and storytelling to build playable interactive worlds.",
    description:
      "Game Developers build real-time interactive simulations using Unity (C#) or Unreal, implementing gameplay mechanics, physics loops, AI behaviors, and frame-rate optimizations.",
    salaryIndia: "₹4.5L – ₹15L / yr",
    salaryGlobal: "$80k – $140k / yr",
    demandLevel: "Growing",
    difficulty: "Intermediate",
    typicalDay:
      "Scripting player movement and combat systems in C#, profiling frame times, tuning particle effects, and playtesting level balance.",
    growthOutlook: "+17% growth across mobile gaming, indie studios, and interactive 3D/XR.",
    requiredSkills: [
      { name: "C# / Unity", weight: 10, targetLevel: 85, category: "Game Core" },
      { name: "Data Structures & Algorithms", weight: 8, targetLevel: 75, category: "CS Core" },
      { name: "Git & GitHub", weight: 6, targetLevel: 65, category: "Tooling" },
      { name: "UI/UX & Figma", weight: 5, targetLevel: 55, category: "Design" },
      { name: "Python", weight: 4, targetLevel: 45, category: "Scripting" },
    ],
    interviewTopics: [
      {
        topic: "Game Loops & Math",
        difficulty: "Medium",
        sampleQuestions: [
          "Why is deltaTime essential in Update() vs FixedUpdate() in Unity?",
          "How do dot product and cross product help implement enemy field-of-view?",
        ],
      },
    ],
    behavioralQuestions: [
      "What did you cut or simplify to ship a game jam project on time?",
    ],
    resumeChecklist: [
      "2+ playable builds hosted on itch.io or GitHub Releases",
      "Short 60-second gameplay reel showing mechanics you programmed",
    ],
  },
];

export function getRoleBySlug(slug: string): CareerRoleDTO | undefined {
  return CAREER_ROLES.find((r) => r.slug === slug);
}
