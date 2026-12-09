"use client";

import Link from "next/link";
import { ArrowRight, Compass, SlidersHorizontal } from "lucide-react";
import { RequireAuth } from "@/components/layout/RequireAuth";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { GlassCard } from "@/components/ui/GlassCard";
import { Chip } from "@/components/ui/Chip";
import { buttonStyles } from "@/components/ui/button-styles";
import { useAuth } from "@/hooks/useAuth";

export default function OnboardingPage() {
  const { user } = useAuth();

  return (
    <RequireAuth>
      <div className="min-h-screen bg-bg-0 text-text flex flex-col">
        <Nav />

        <main className="mx-auto flex w-full max-w-[1200px] flex-1 items-center justify-center px-4 py-12">
          <GlassCard padding="lg" className="w-full max-w-xl space-y-6">
            <div className="space-y-2">
              <Chip variant="cyan" size="sm" icon={<SlidersHorizontal className="h-3.5 w-3.5" />}>
                Phase 6 Target
              </Chip>
              <h1 className="font-display text-3xl font-bold text-text">
                Preference quiz coming next
              </h1>
              <p className="text-sm text-muted">
                Signed in as{" "}
                <span className="text-text font-medium">
                  {user?.isAnonymous ? "Guest" : user?.email || user?.displayName || "User"}
                </span>
                . Your 5-step onboarding quiz will be built in Phase 6. For now, you can jump into
                Discover or open the active swipe deck.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/discover"
                className={buttonStyles({ variant: "primary", size: "md" })}
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                Continue to Discover
              </Link>
              <Link
                href="/"
                className={buttonStyles({ variant: "secondary", size: "md" })}
              >
                Open current swipe app
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </GlassCard>
        </main>

        <Footer />
      </div>
    </RequireAuth>
  );
}
