"use client";

import { useState } from "react";
import {
  Bell,
  Check,
  Heart,
  Home,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { RangeSlider, Slider } from "@/components/ui/Slider";
import { AuthSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { toast } from "@/components/ui/Toaster";
import { formatInr } from "@/lib/utils";

const TOKEN_SWATCHES = [
  { name: "bg-0", token: "bg-bg-0", label: "Page background" },
  { name: "bg-1", token: "bg-bg-1", label: "Elevated section" },
  { name: "surface", token: "bg-surface", label: "Glass fill" },
  { name: "border", token: "bg-border", label: "Glass border" },
  { name: "text", token: "bg-text", label: "Primary text" },
  { name: "muted", token: "bg-muted", label: "Muted text" },
  { name: "violet", token: "bg-violet", label: "Primary glow" },
  { name: "cyan", token: "bg-cyan", label: "Focus / AI accent" },
  { name: "pink", token: "bg-pink", label: "Wordmark accent" },
  { name: "amber", token: "bg-amber", label: "Warning accent" },
  { name: "like", token: "bg-like", label: "Like / success" },
  { name: "skip", token: "bg-skip", label: "Skip / error" },
] as const;

const FILTER_CITIES = ["Pune", "Bengaluru", "Mumbai", "Hyderabad", "Gurugram"];
const INITIAL_REMOVABLE = ["2 BHK", "Semi-furnished", "Pet-friendly"];

export function StyleguideView() {
  const [liveLoading, setLiveLoading] = useState(false);
  const [selectedCities, setSelectedCities] = useState<string[]>(["Pune", "Bengaluru"]);
  const [removableTags, setRemovableTags] = useState<string[]>(INITIAL_REMOVABLE);
  const [searchInput, setSearchInput] = useState("Baner, Pune");
  const [singleRent, setSingleRent] = useState(32000);
  const [budgetRange, setBudgetRange] = useState<[number, number]>([20000, 45000]);
  const [showAuthSkeleton, setShowAuthSkeleton] = useState(false);

  const triggerLiveLoading = () => {
    setLiveLoading(true);
    setTimeout(() => {
      setLiveLoading(false);
      toast.success("Action completed");
    }, 1500);
  };

  const toggleCity = (city: string) => {
    setSelectedCities((prev) =>
      prev.includes(city) ? prev.filter((item) => item !== city) : [...prev, city]
    );
  };

  return (
    <div className="min-h-screen bg-bg-0 text-text flex flex-col">
      <Nav />

      <main className="mx-auto w-full max-w-[1200px] flex-1 space-y-10 px-4 py-10">
        <header className="space-y-2 border-b border-border pb-6">
          <Chip variant="amber" size="sm">
            Dev only — hidden in production
          </Chip>
          <h1 className="font-display text-3xl font-bold text-text sm:text-4xl">
            Vespera UI Styleguide
          </h1>
          <p className="max-w-2xl text-sm text-muted">
            Dark Glass + Neon Skyline primitives and interactive states (hover, focus, disabled,
            loading). Press <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-xs text-text">Tab</kbd> to
            verify cyan focus rings across every control.
          </p>
        </header>

        {/* 1. Tokens & Typography */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-text">
            1. Design Tokens &amp; Typography
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {TOKEN_SWATCHES.map((swatch) => (
              <GlassCard key={swatch.name} padding="sm" className="space-y-2">
                <div
                  className={`h-10 w-full rounded-xl border border-border ${swatch.token}`}
                />
                <div>
                  <p className="font-mono text-xs font-semibold text-text">{swatch.name}</p>
                  <p className="text-xs text-muted">{swatch.label}</p>
                </div>
              </GlassCard>
            ))}
          </div>

          <GlassCard className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wider text-muted">Display (Space Grotesk)</p>
              <p className="font-display text-2xl font-bold text-text">
                Evening light. Exceptional homes.
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wider text-muted">Body (Geist Sans)</p>
              <p className="text-sm text-muted">
                Swipe through curated rental homes across Indian metros with plain-English AI
                explanations and transparent move-in math.
              </p>
            </div>
          </GlassCard>
        </section>

        {/* 2. Buttons */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-text">
            2. Buttons (Variants, Sizes &amp; States)
          </h2>
          <GlassCard className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wider text-muted">Variants</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary" onClick={() => toast.success("Primary clicked")}>
                  Primary
                </Button>
                <Button variant="secondary" onClick={() => toast.info("Secondary clicked")}>
                  Secondary
                </Button>
                <Button variant="ghost" onClick={() => toast("Ghost clicked")}>
                  Ghost
                </Button>
                <Button
                  variant="like"
                  leftIcon={<Heart className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => toast.success("Liked")}
                >
                  Like
                </Button>
                <Button
                  variant="danger"
                  leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => toast.error("Skipped")}
                >
                  Danger
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wider text-muted">Sizes</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm" onClick={() => toast("Small button")}>
                  Small
                </Button>
                <Button size="md" onClick={() => toast("Medium button")}>
                  Medium
                </Button>
                <Button size="lg" onClick={() => toast("Large button")}>
                  Large
                </Button>
                <Button
                  size="icon"
                  variant="secondary"
                  aria-label="Home icon button"
                  onClick={() => toast("Icon button")}
                >
                  <Home className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wider text-muted">
                States (Focus ring, Disabled, Loading)
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="secondary"
                  className="ring-2 ring-cyan ring-offset-2 ring-offset-bg-0"
                  onClick={() => toast.info("Focus ring preview")}
                >
                  Focus ring sample
                </Button>
                <Button variant="primary" disabled>
                  Disabled primary
                </Button>
                <Button variant="secondary" disabled>
                  Disabled secondary
                </Button>
                <Button variant="primary" loading>
                  Static loading
                </Button>
                <Button
                  variant="secondary"
                  loading={liveLoading}
                  onClick={triggerLiveLoading}
                  leftIcon={<Sparkles className="h-4 w-4 text-cyan" aria-hidden="true" />}
                >
                  {liveLoading ? "Working..." : "Test 1.5s loading"}
                </Button>
              </div>
            </div>
          </GlassCard>
        </section>

        {/* 3. GlassCards */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-text">
            3. Glass Cards
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <GlassCard>
              <h3 className="font-display text-lg font-semibold text-text">Default GlassCard</h3>
              <p className="mt-1 text-sm text-muted">
                Uses frosted surface fill, hairline border, and soft violet ambient shadow.
              </p>
            </GlassCard>
            <GlassCard interactive>
              <h3 className="font-display text-lg font-semibold text-text">
                Interactive GlassCard (Hover)
              </h3>
              <p className="mt-1 text-sm text-muted">
                Hover over this card to see the border and glow intensify smoothly.
              </p>
            </GlassCard>
          </div>
        </section>

        {/* 4. Chips */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-text">
            4. Chips (Interactive, Static, Removable &amp; Disabled)
          </h2>
          <GlassCard className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wider text-muted">
                Interactive multi-select ({selectedCities.length} selected)
              </p>
              <div className="flex flex-wrap gap-2">
                {FILTER_CITIES.map((city) => {
                  const isSelected = selectedCities.includes(city);
                  return (
                    <Chip
                      key={city}
                      selected={isSelected}
                      icon={isSelected ? <Check className="h-3.5 w-3.5" /> : undefined}
                      onClick={() => toggleCity(city)}
                    >
                      {city}
                    </Chip>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wider text-muted">
                Static status chips &amp; disabled chip
              </p>
              <div className="flex flex-wrap gap-2">
                <Chip variant="default">Default</Chip>
                <Chip variant="violet">AI Match 92%</Chip>
                <Chip variant="cyan">Near Metro</Chip>
                <Chip variant="like">Pet-friendly</Chip>
                <Chip variant="amber">Deposit 2x</Chip>
                <Chip variant="skip">Skipped</Chip>
                <Chip disabled onClick={() => undefined}>
                  Disabled toggle
                </Chip>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wider text-muted">Removable chips</p>
              <div className="flex flex-wrap items-center gap-2">
                {removableTags.map((tag) => (
                  <Chip
                    key={tag}
                    variant="violet"
                    removeLabel={`Remove ${tag}`}
                    onRemove={() =>
                      setRemovableTags((prev) => prev.filter((item) => item !== tag))
                    }
                  >
                    {tag}
                  </Chip>
                ))}
                {removableTags.length < INITIAL_REMOVABLE.length && (
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                    onClick={() => setRemovableTags(INITIAL_REMOVABLE)}
                  >
                    Reset tags
                  </Button>
                )}
              </div>
            </div>
          </GlassCard>
        </section>

        {/* 5. Inputs & Sliders */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-text">
            5. Inputs &amp; Sliders
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <GlassCard className="space-y-4">
              <Input
                label="Preferred locality"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                hint="Example: Indiranagar, Bengaluru or Baner, Pune"
              />
              <Input
                label="Error state"
                defaultValue="abc"
                error="That password is too short. Please use at least 6 characters."
              />
              <Input
                label="Disabled input"
                value="Read-only preview"
                disabled
              />
            </GlassCard>

            <GlassCard className="space-y-6">
              <Slider
                label="Target monthly rent"
                min={10000}
                max={80000}
                step={1000}
                value={singleRent}
                onChange={setSingleRent}
                formatValue={formatInr}
                hint="Formatted with Indian digit grouping."
              />
              <RangeSlider
                label="Budget range"
                min={10000}
                max={80000}
                step={2000}
                value={budgetRange}
                onChange={setBudgetRange}
                formatValue={formatInr}
              />
              <Slider
                label="Disabled slider"
                min={10000}
                max={80000}
                step={5000}
                value={25000}
                onChange={() => undefined}
                formatValue={formatInr}
                disabled
              />
            </GlassCard>
          </div>
        </section>

        {/* 6. Skeletons & Toasts */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-text">
            6. Skeletons &amp; Toasts
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <GlassCard className="space-y-4">
              <div className="flex items-center gap-3">
                <Skeleton variant="circle" />
                <div className="flex-1 space-y-2">
                  <Skeleton variant="line" className="w-1/2" />
                  <Skeleton variant="line" className="w-3/4" />
                </div>
              </div>
              <Skeleton variant="card" className="h-32" />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowAuthSkeleton((prev) => !prev)}
              >
                {showAuthSkeleton ? "Hide AuthSkeleton preview" : "Preview AuthSkeleton"}
              </Button>
            </GlassCard>

            <GlassCard className="space-y-4">
              <p className="text-sm text-muted">
                Click any button below to test the dark-glass Sonner toaster.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="like"
                  onClick={() => toast.success("Saved to your shortlist")}
                >
                  Success toast
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<Bell className="h-3.5 w-3.5 text-cyan" aria-hidden="true" />}
                  onClick={() => toast.info("AI is learning your taste")}
                >
                  Info toast
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => toast.warning("Offline mode: showing seed homes")}
                >
                  Warning toast
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => toast.error("Could not connect right now")}
                >
                  Error toast
                </Button>
              </div>
            </GlassCard>
          </div>

          {showAuthSkeleton && (
            <div className="overflow-hidden rounded-card border border-border">
              <AuthSkeleton />
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
