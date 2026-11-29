"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/components/providers/app-providers";

export function LandingDemoButton() {
  const router = useRouter();
  const { toast } = useApp();
  const [loading, setLoading] = useState(false);

  const handleDemo = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persona: "ai-student" }),
      });
      if (!res.ok) throw new Error("Demo login failed");
      toast({
        title: "Signed in as Aarav Sharma (Demo)",
        description: "Exploring 2nd-year CS AI/ML Engineer journey.",
      });
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast({
        title: "Could not start demo",
        description: "Please sign in or seed the database first.",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button size="lg" onClick={handleDemo} disabled={loading} className="h-12 px-6">
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading Demo Workspace…
        </>
      ) : (
        <>
          <Sparkles className="h-4 w-4" />
          Try Demo Account
        </>
      )}
    </Button>
  );
}
