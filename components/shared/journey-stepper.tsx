"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { label: "Profile", href: "/onboarding" },
  { label: "Careers", href: "/careers" },
  { label: "Assess", href: "/skills" },
  { label: "Gap", href: "/gap-analysis" },
  { label: "Roadmap", href: "/roadmap" },
  { label: "Build", href: "/projects" },
];

export function JourneyStepper() {
  const pathname = usePathname();
  const activeIdx = STEPS.findIndex((s) => pathname.startsWith(s.href));

  return (
    <nav aria-label="Career journey progress" className="hidden items-center gap-1 lg:flex">
      {STEPS.map((step, idx) => {
        const isCurrent = idx === activeIdx;
        const isPast = activeIdx > idx;
        return (
          <div key={step.href} className="flex items-center">
            <Link
              href={step.href}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                isCurrent
                  ? "bg-primary/15 text-primary"
                  : isPast
                  ? "text-emerald-600 dark:text-emerald-400 hover:bg-muted"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <span
                className={cn(
                  "flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold",
                  isCurrent
                    ? "bg-primary text-primary-foreground"
                    : isPast
                    ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {isPast ? <Check className="h-2.5 w-2.5" /> : idx + 1}
              </span>
              {step.label}
            </Link>
            {idx < STEPS.length - 1 && (
              <span className="mx-0.5 h-px w-3 bg-border" aria-hidden="true" />
            )}
          </div>
        );
      })}
    </nav>
  );
}
