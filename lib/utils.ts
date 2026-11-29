import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function skillLevelToScore(level: "Beginner" | "Intermediate" | "Advanced", verifiedScore?: number): number {
  const base = level === "Advanced" ? 80 : level === "Intermediate" ? 55 : 28;
  if (typeof verifiedScore === "number") {
    // Blend self-rating with verified quiz score, giving higher weight to verified quiz
    return Math.round(base * 0.25 + verifiedScore * 0.75);
  }
  return base;
}

export function scoreToLevel(score: number): "Beginner" | "Intermediate" | "Advanced" {
  if (score >= 72) return "Advanced";
  if (score >= 45) return "Intermediate";
  return "Beginner";
}

export function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatRelativeDate(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
