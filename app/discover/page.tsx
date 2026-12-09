"use client";

import Link from "next/link";
import { ArrowRight, Compass, SlidersHorizontal } from "lucide-react";
import { RequireAuth } from "@/components/layout/RequireAuth";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { GlassCard } from "@/components/ui/GlassCard";
import { Chip } from "@/components/ui/Chip";
import { buttonStyles } from "@/components/ui/button-styles";

export default function DiscoverPage() {
  return (
    <RequireAuth>
      <div className="min-h-screen bg-bg-0 text-text flex flex-col">
        <Nav />

        <main className="mx-auto flex w-full max-w-[1200px] flex-1 items-center justify-center px-4 py-12">
          <GlassCard padding="lg" className="w-full max-w-xl space-y-6">
            <div className="space-y-2">
              <Chip variant="violet" size="sm" icon={<Compass className="h-3.5 w-3.5" />}>
                Phase 4 Target
              </Chip>
              <h1 className="font-display text-3xl font-bold text-text">
                Vespera Discover deck
              </h1>
              <p className="text-sm text-muted">
                This protected route is ready for the v2 3-card swipe deck and filter bar in Phase
                4. Meanwhile, the existing swipe deck is still running on the home page.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/"
                className={buttonStyles({ variant: "primary", size: "md" })}
              >
                Open current swipe app
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/onboarding"
                className={buttonStyles({ variant: "secondary", size: "md" })}
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Preview Onboarding
              </Link>
            </div>
          </GlassCard>
        </main>

        <Footer />
      </div>
    </RequireAuth>
  );
}
