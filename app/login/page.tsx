"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "firebase/auth";
import { AlertCircle, ArrowRight, Sparkles, UserCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { isFirebaseConfigured } from "@/lib/firebase";
import { ensureUserDoc } from "@/lib/firestore/users";
import { getFriendlyAuthError } from "@/lib/auth-errors";
import { useUserStore } from "@/store/useUserStore";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { Input } from "@/components/ui/Input";
import { toast } from "@/components/ui/Toaster";
import { cn } from "@/lib/utils";

type AuthMode = "signin" | "register";
type PendingAction = "email" | "google" | "guest" | null;

function GoogleMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0 fill-current"
    >
      <path d="M21.35 11.1H12v2.98h5.35c-.23 1.48-1.69 4.35-5.35 4.35-3.22 0-5.85-2.67-5.85-5.95S8.78 6.53 12 6.53c1.84 0 3.07.78 3.77 1.46l2.57-2.48C16.69 3.96 14.55 3 12 3 6.97 3 2.9 7.07 2.9 12.1S6.97 21.2 12 21.2c6.94 0 8.65-4.86 8.65-7.38 0-.5-.05-.88-.1-1.27Z" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const {
    user,
    loginWithEmailPassword,
    registerWithEmailPassword,
    loginWithGoogle,
    loginAsGuest,
    logout,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  const isBusy = pendingAction !== null;

  const finishLogin = async (firebaseUser: User, successMessage: string) => {
    try {
      const userDoc = await ensureUserDoc({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
        isAnonymous: firebaseUser.isAnonymous,
      });
      useUserStore.getState().hydrateUserDoc(userDoc);
      toast.success(successMessage);
      router.replace(userDoc?.onboardingComplete ? "/discover" : "/onboarding");
    } catch {
      toast.warning("Signed in, but could not sync your profile right now.");
      router.replace("/onboarding");
    }
  };

  const handleModeChange = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }
    if (mode === "register" && password.length < 6) {
      setError("That password is too short. Please use at least 6 characters.");
      return;
    }

    setPendingAction("email");
    try {
      const signedInUser =
        mode === "register"
          ? await registerWithEmailPassword(trimmedEmail, password)
          : await loginWithEmailPassword(trimmedEmail, password);
      await finishLogin(
        signedInUser,
        mode === "register" ? "Account created" : "Welcome back"
      );
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setPendingAction(null);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setPendingAction("google");
    try {
      const signedInUser = await loginWithGoogle();
      await finishLogin(signedInUser, "Signed in with Google");
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setPendingAction(null);
    }
  };

  const handleGuestLogin = async () => {
    setError(null);
    setPendingAction("guest");
    try {
      const guestUser = await loginAsGuest();
      await finishLogin(guestUser, "Signed in as guest");
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <div className="min-h-screen bg-bg-0 text-text flex flex-col relative overflow-hidden">
      {/* Calm 2D ambient gradient blobs (Tier 2, no WebGL) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-violet/20 blur-3xl animate-blob"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-cyan/15 blur-3xl animate-blob animation-delay-2000"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-pink/15 blur-3xl animate-blob animation-delay-4000"
      />

      <Nav />

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-4">
          {!isFirebaseConfigured && (
            <div
              role="alert"
              className="rounded-2xl border border-amber/40 bg-amber/10 px-4 py-3 text-sm text-amber"
            >
              Setup needed: add your <code className="font-mono">NEXT_PUBLIC_FIREBASE_*</code> keys
              to <code className="font-mono">.env.local</code> to enable sign-in.
            </div>
          )}

          <GlassCard padding="lg" className="space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2">
                <span className="font-display text-2xl font-bold tracking-tight bg-gradient-to-r from-pink to-violet bg-clip-text text-transparent">
                  Vespera
                </span>
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-pink shadow-[0_0_10px_var(--color-pink)]"
                />
              </div>
              <h1 className="font-display text-2xl font-bold text-text sm:text-3xl">
                {mode === "register" ? "Create your account" : "Welcome back"}
              </h1>
              <p className="text-sm text-muted">
                {mode === "register"
                  ? "Save your shortlist and let AI learn your taste."
                  : "Sign in to continue discovering homes."}
              </p>
            </div>

            {user && !isBusy && (
              <div className="rounded-2xl border border-cyan/35 bg-cyan/10 p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-text">
                  <UserCheck className="h-4 w-4 shrink-0 text-cyan" aria-hidden="true" />
                  <span className="truncate">
                    Currently signed in as{" "}
                    {user.isAnonymous ? "Guest" : user.email || user.displayName || "User"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/discover"
                    className={buttonStyles({ variant: "primary", size: "sm" })}
                  >
                    Continue to Discover
                  </Link>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void logout()}
                  >
                    Sign out
                  </Button>
                </div>
              </div>
            )}

            {/* Tabs: Sign in / Register */}
            <div
              role="tablist"
              aria-label="Account mode"
              className="grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-bg-1/80 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signin"}
                onClick={() => handleModeChange("signin")}
                className={cn(
                  "min-h-11 rounded-lg text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan",
                  mode === "signin"
                    ? "bg-surface text-text border border-border shadow-sm"
                    : "text-muted hover:text-text"
                )}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                onClick={() => handleModeChange("register")}
                className={cn(
                  "min-h-11 rounded-lg text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan",
                  mode === "register"
                    ? "bg-surface text-text border border-border shadow-sm"
                    : "text-muted hover:text-text"
                )}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-4" noValidate>
              <Input
                label="Email address"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={isBusy}
                required
              />

              <Input
                label="Password"
                type="password"
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                disabled={isBusy}
                required
              />

              {error && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="flex items-start gap-2.5 rounded-xl border border-skip/40 bg-skip/10 px-4 py-3 text-sm text-skip"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={pendingAction === "email"}
                disabled={isBusy}
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                {mode === "register" ? "Create account" : "Sign in"}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase tracking-wider">
                <span className="bg-bg-1 px-3 text-muted">or</span>
              </div>
            </div>

            <div className="space-y-3">
              <Button
                type="button"
                variant="secondary"
                size="md"
                fullWidth
                loading={pendingAction === "google"}
                disabled={isBusy}
                onClick={handleGoogleLogin}
                leftIcon={<GoogleMark />}
              >
                Continue with Google
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="md"
                fullWidth
                loading={pendingAction === "guest"}
                disabled={isBusy}
                onClick={handleGuestLogin}
                leftIcon={<Sparkles className="h-4 w-4 text-cyan" aria-hidden="true" />}
                className="border border-border/80 bg-bg-1/50 hover:border-cyan/50"
              >
                Try as guest
              </Button>
              <p className="text-center text-xs text-muted">
                Instant guest access — no sign-up required.
              </p>
            </div>
          </GlassCard>
        </div>
      </main>

      <Footer />
    </div>
  );
}
