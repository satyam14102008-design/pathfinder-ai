"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Loader2, Plus, RefreshCw, Send, Sparkles, X, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AiSourceBadge } from "@/components/shared/ai-source-badge";
import { useApp } from "@/components/providers/app-providers";
import { MentorAction } from "@/lib/types";

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
  actions?: MentorAction[];
  source?: string;
}

const SUGGESTED_PROMPTS = [
  "What should I focus on this week?",
  "Am I ready for internships yet?",
  "I fell behind — help me adjust",
];

export function MentorWidget() {
  const router = useRouter();
  const { toast } = useApp();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadedHistory, setLoadedHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && !loadedHistory) {
      fetch("/api/ai/mentor")
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.messages) {
            setMessages(data.messages);
          }
          setLoadedHistory(true);
        })
        .catch(() => setLoadedHistory(true));
    }
  }, [open, loadedHistory]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const tempUser: ChatMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    setMessages((prev) => [...prev, tempUser]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: data.reply,
          actions: data.suggestedActions,
          source: data.source,
        },
      ]);
    } catch {
      toast({
        title: "Mentor unavailable",
        description: "Please try again in a moment.",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const triggerAction = async (action: MentorAction) => {
    if (action.type === "open_page" && typeof action.payload?.href === "string") {
      setOpen(false);
      router.push(action.payload.href);
      return;
    }

    if (action.type === "add_task") {
      const res = await fetch("/api/roadmap/add-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action.payload),
      });
      if (res.ok) {
        toast({
          title: "Task added to your Roadmap",
          description: String(action.payload?.title ?? "Custom practice task"),
        });
        router.refresh();
      }
      return;
    }

    if (action.type === "replan_roadmap") {
      setOpen(false);
      router.push("/roadmap?replan=1");
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Open AI Career Mentor"
        className="fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-accent px-4 py-3 text-sm font-semibold text-white shadow-elevated transition-transform hover:scale-105 active:scale-95 md:bottom-6 md:right-6"
      >
        <Sparkles className="h-4 w-4" />
        <span className="hidden sm:inline">AI Mentor</span>
      </button>

      {/* Mentor Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-label="AI Career Mentor Chat"
            className="fixed bottom-20 right-4 z-50 flex h-[520px] max-h-[78vh] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-elevated md:bottom-20 md:right-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border bg-gradient-to-r from-primary/10 to-accent/10 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-bold text-foreground">
                    PathFinder AI Mentor
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    Synced with your skills, readiness & roadmap
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close AI Mentor"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.length === 0 && !loading && (
                <div className="rounded-xl bg-muted/50 p-3.5 text-xs text-muted-foreground">
                  Ask anything about your career path, weekly tasks, projects, or interview prep.
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-muted/50 text-foreground"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {msg.role === "assistant" && msg.source && (
                      <div className="mt-2 flex items-center justify-end">
                        <AiSourceBadge source={msg.source} />
                      </div>
                    )}
                  </div>

                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {msg.actions.map((act, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => triggerAction(act)}
                          className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary hover:bg-primary/20"
                        >
                          {act.type === "add_task" && <Plus className="h-3 w-3" />}
                          {act.type === "replan_roadmap" && <RefreshCw className="h-3 w-3" />}
                          {act.type === "open_page" && <ArrowRight className="h-3 w-3" />}
                          {act.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  Thinking with your profile context…
                </div>
              )}
            </div>

            {/* Suggested Prompts */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-border/60 px-3 py-2">
              {SUGGESTED_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => sendMessage(p)}
                  className="shrink-0 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2 border-t border-border p-3"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask your AI mentor…"
                aria-label="Message AI mentor"
                className="h-9 text-sm"
              />
              <Button type="submit" size="icon" disabled={loading || !input.trim()} aria-label="Send message">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
