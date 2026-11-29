"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

const DEFAULT_MESSAGES = [
  "Analysing your skills and quiz scores…",
  "Mapping role requirements & industry benchmarks…",
  "Personalising priorities for your weekly schedule…",
  "Validating milestones and resources…",
];

export function AiLoader({
  messages = DEFAULT_MESSAGES,
  compact = false,
}: {
  messages?: string[];
  compact?: boolean;
}) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((i) => (i + 1) % messages.length);
    }, 1800);
    return () => clearInterval(timer);
  }, [messages]);

  return (
    <div
      className={
        compact
          ? "flex items-center gap-3 rounded-2xl border border-border bg-card p-4"
          : "flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-10 text-center"
      }
    >
      <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Sparkles className="h-6 w-6 animate-pulse" />
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-2xl border-2 border-dashed border-primary/40"
        />
      </div>
      <div className={compact ? "text-left" : "mt-4 space-y-2"}>
        <p className="text-sm font-medium text-foreground">{messages[idx]}</p>
        {!compact && (
          <div className="mx-auto mt-4 grid w-full max-w-md gap-2">
            <div className="h-3 w-3/4 animate-pulse rounded-full bg-muted mx-auto" />
            <div className="h-3 w-1/2 animate-pulse rounded-full bg-muted mx-auto" />
          </div>
        )}
      </div>
    </div>
  );
}
