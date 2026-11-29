import { LearningResource } from "@/lib/types";

export const VERIFIED_RESOURCES: Record<string, LearningResource[]> = {
  Python: [
    { title: "Official Python Tutorial", url: "https://docs.python.org/3/tutorial/", type: "Docs" },
    { title: "freeCodeCamp Scientific Computing with Python", url: "https://www.freecodecamp.org/learn/scientific-computing-with-python/", type: "Interactive" },
    { title: "CS50's Introduction to Programming with Python", url: "https://cs50.harvard.edu/python/", type: "Course" },
  ],
  "Machine Learning": [
    { title: "scikit-learn User Guide", url: "https://scikit-learn.org/stable/user_guide.html", type: "Docs" },
    { title: "Kaggle Intro to Machine Learning", url: "https://www.kaggle.com/learn/intro-to-machine-learning", type: "Interactive" },
    { title: "Google Machine Learning Crash Course", url: "https://developers.google.com/machine-learning/crash-course", type: "Course" },
  ],
  "Deep Learning": [
    { title: "PyTorch Official Tutorials", url: "https://pytorch.org/tutorials/", type: "Docs" },
    { title: "Hugging Face LLM Course", url: "https://huggingface.co/learn/llm-course", type: "Course" },
    { title: "fast.ai Practical Deep Learning", url: "https://course.fast.ai/", type: "Course" },
  ],
  "Statistics & Probability": [
    { title: "Khan Academy Statistics & Probability", url: "https://www.khanacademy.org/math/statistics-probability", type: "Course" },
    { title: "Seeing Theory Visual Probability", url: "https://seeing-theory.brown.edu/", type: "Interactive" },
  ],
  "Pandas & NumPy": [
    { title: "Kaggle Pandas Micro-Course", url: "https://www.kaggle.com/learn/pandas", type: "Interactive" },
    { title: "Pandas Official Getting Started", url: "https://pandas.pydata.org/docs/getting_started/index.html", type: "Docs" },
  ],
  "Data Visualization": [
    { title: "Kaggle Data Visualization", url: "https://www.kaggle.com/learn/data-visualization", type: "Interactive" },
    { title: "Matplotlib Official Tutorials", url: "https://matplotlib.org/stable/tutorials/index.html", type: "Docs" },
  ],
  "SQL & Databases": [
    { title: "SQLBolt Interactive Lessons", url: "https://sqlbolt.com/", type: "Interactive" },
    { title: "PostgreSQL Official Tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html", type: "Docs" },
    { title: "Mode SQL Tutorial", url: "https://mode.com/sql-tutorial/", type: "Guide" },
  ],
  "HTML & CSS": [
    { title: "MDN Web Docs: HTML & CSS", url: "https://developer.mozilla.org/en-US/docs/Learn", type: "Docs" },
    { title: "freeCodeCamp Responsive Web Design", url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/", type: "Interactive" },
  ],
  JavaScript: [
    { title: "JavaScript.info Modern Tutorial", url: "https://javascript.info/", type: "Guide" },
    { title: "MDN JavaScript Guide", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide", type: "Docs" },
  ],
  TypeScript: [
    { title: "TypeScript Official Handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html", type: "Docs" },
    { title: "Total TypeScript Beginners", url: "https://www.totaltypescript.com/tutorials/beginners-typescript", type: "Course" },
  ],
  React: [
    { title: "React Official Learn Guide", url: "https://react.dev/learn", type: "Docs" },
    { title: "freeCodeCamp Front End Libraries", url: "https://www.freecodecamp.org/learn/front-end-development-libraries/", type: "Interactive" },
  ],
  "Next.js": [
    { title: "Next.js Official Learn App Router", url: "https://nextjs.org/learn", type: "Interactive" },
    { title: "Next.js Documentation", url: "https://nextjs.org/docs", type: "Docs" },
  ],
  "Node.js": [
    { title: "Node.js Official Learn", url: "https://nodejs.org/en/learn/getting-started/introduction-to-nodejs", type: "Docs" },
    { title: "The Odin Project NodeJS Path", url: "https://www.theodinproject.com/paths/full-stack-javascript", type: "Course" },
  ],
  "REST & GraphQL APIs": [
    { title: "MDN HTTP & REST Overview", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview", type: "Docs" },
    { title: "roadmap.sh Backend Guide", url: "https://roadmap.sh/backend", type: "Guide" },
  ],
  "Git & GitHub": [
    { title: "Learn Git Branching Interactive", url: "https://learngitbranching.js.org/", type: "Interactive" },
    { title: "GitHub Skills", url: "https://skills.github.com/", type: "Interactive" },
  ],
  "Docker & Containers": [
    { title: "Docker Official Get Started", url: "https://docs.docker.com/get-started/", type: "Docs" },
    { title: "Play with Docker Classroom", url: "https://training.play-with-docker.com/", type: "Interactive" },
  ],
  "Cloud (AWS/GCP)": [
    { title: "AWS Skill Builder Free Courses", url: "https://explore.skillbuilder.aws/", type: "Course" },
    { title: "Google Cloud Skills Boost", url: "https://www.cloudskillsboost.google/", type: "Interactive" },
  ],
  "Linux & Networking": [
    { title: "Linux Journey Interactive", url: "https://linuxjourney.com/", type: "Interactive" },
    { title: "roadmap.sh DevOps Guide", url: "https://roadmap.sh/devops", type: "Guide" },
  ],
  "Cybersecurity Fundamentals": [
    { title: "OWASP Top 10 Official Guide", url: "https://owasp.org/www-project-top-ten/", type: "Docs" },
    { title: "PortSwigger Web Security Academy", url: "https://portswigger.net/web-security", type: "Interactive" },
  ],
  "UI/UX & Figma": [
    { title: "Figma Official Learn Design", url: "https://help.figma.com/hc/en-us/categories/360002051613", type: "Docs" },
    { title: "Laws of UX", url: "https://lawsofux.com/", type: "Guide" },
  ],
  "React Native / Flutter": [
    { title: "React Native Official Docs", url: "https://reactnative.dev/docs/getting-started", type: "Docs" },
    { title: "Expo Official Tutorial", url: "https://docs.expo.dev/tutorial/introduction/", type: "Interactive" },
  ],
  "Testing & QA Automation": [
    { title: "Playwright Official Docs", url: "https://playwright.dev/docs/intro", type: "Docs" },
    { title: "Test Automation University", url: "https://testautomationu.applitools.com/", type: "Course" },
  ],
  "C# / Unity": [
    { title: "Unity Learn Official Pathways", url: "https://learn.unity.com/", type: "Course" },
    { title: "Microsoft C# Documentation", url: "https://learn.microsoft.com/en-us/dotnet/csharp/", type: "Docs" },
  ],
  "Data Structures & Algorithms": [
    { title: "NeetCode Roadmap", url: "https://neetcode.io/roadmap", type: "Guide" },
    { title: "VisuAlgo Algorithm Visualizations", url: "https://visualgo.net/en", type: "Interactive" },
  ],
  "System Design": [
    { title: "System Design Primer (GitHub)", url: "https://github.com/donnemartin/system-design-primer", type: "Guide" },
    { title: "roadmap.sh System Design", url: "https://roadmap.sh/system-design", type: "Guide" },
  ],
};

export function getResourcesForSkill(skillName: string): LearningResource[] {
  if (VERIFIED_RESOURCES[skillName]) return VERIFIED_RESOURCES[skillName];
  const key = Object.keys(VERIFIED_RESOURCES).find(
    (k) => k.toLowerCase().includes(skillName.toLowerCase()) || skillName.toLowerCase().includes(k.toLowerCase())
  );
  return key
    ? VERIFIED_RESOURCES[key]
    : [{ title: "roadmap.sh Developer Roadmaps", url: "https://roadmap.sh/", type: "Guide" }];
}
