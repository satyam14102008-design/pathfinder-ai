"use client";

import { useState } from "react";
import { ChevronDown, Info } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { AiSourceBadge } from "@/components/shared/ai-source-badge";

export function HowAiPersonalised({
  inputs,
  source,
  note,
}: {
  inputs: string[];
  source: "ai" | "template" | string;
  note?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-border/80 bg-muted/40">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <span className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-primary" />
          How AI personalised this
          <AiSourceBadge source={source} />
        </span>
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="border-t border-border/70 px-3.5 py-3 text-xs text-muted-foreground">
              <p className="mb-2 font-medium text-foreground">
                {note ?? "Profile signals injected into the recommendation engine:"}
              </p>
              <ul className="space-y-1">
                {inputs.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
