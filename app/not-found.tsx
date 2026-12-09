import Link from "next/link";
import { Compass, Home } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Chip } from "@/components/ui/Chip";
import { buttonStyles } from "@/components/ui/button-styles";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg-0 px-4 py-12 text-text">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/4 h-80 w-80 rounded-full bg-violet/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 right-1/4 h-80 w-80 rounded-full bg-cyan/15 blur-3xl"
      />

      <GlassCard padding="lg" className="relative z-10 w-full max-w-md text-center space-y-6">
        <div className="space-y-3">
          <div className="flex justify-center">
            <Chip variant="violet" size="sm">
              404 — Page not found
            </Chip>
          </div>
          <h1 className="font-display text-3xl font-bold text-text">
            This address is empty
          </h1>
          <p className="text-sm text-muted">
            We could not find the page you were looking for. It may have moved, or the link might
            be mistyped.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className={buttonStyles({ variant: "primary", size: "md" })}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            href="/discover"
            className={buttonStyles({ variant: "secondary", size: "md" })}
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Go to Discover
          </Link>
        </div>
      </GlassCard>
    </main>
  );
}
