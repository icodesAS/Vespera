"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";

interface ErrorPageProps {
  error: unknown;
  retry?: () => void;
  reset: () => void;
}

export default function ErrorBoundaryPage({ error, retry, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("[Vespera ErrorBoundary]", error);
  }, [error]);

  const errorMessage =
    error instanceof Error && error.message
      ? error.message
      : "An unexpected issue interrupted this view.";

  const digest =
    error &&
    typeof error === "object" &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
      ? (error as { digest: string }).digest
      : null;

  const handleRetry = () => {
    if (typeof retry === "function") {
      retry();
      return;
    }
    reset();
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg-0 px-4 py-12 text-text">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-1/4 h-80 w-80 rounded-full bg-skip/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-1/4 h-80 w-80 rounded-full bg-violet/20 blur-3xl"
      />

      <GlassCard padding="lg" className="relative z-10 w-full max-w-md text-center space-y-6">
        <div className="space-y-3">
          <div className="flex justify-center">
            <Chip
              variant="skip"
              size="sm"
              icon={<AlertTriangle className="h-3.5 w-3.5" />}
            >
              Something went wrong
            </Chip>
          </div>
          <h1 className="font-display text-3xl font-bold text-text">
            We hit a small snag
          </h1>
          <p className="text-sm text-muted">{errorMessage}</p>
          {digest && (
            <p className="font-mono text-xs text-muted/80">Ref: {digest}</p>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            variant="primary"
            size="md"
            onClick={handleRetry}
            leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
          >
            Try again
          </Button>
          <Link
            href="/"
            className={buttonStyles({ variant: "secondary", size: "md" })}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </GlassCard>
    </main>
  );
}
