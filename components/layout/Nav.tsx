"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, UserRound, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { Skeleton } from "@/components/ui/Skeleton";
import { toast } from "@/components/ui/Toaster";
import { cn } from "@/lib/utils";

// Explore (/explore) and Shortlist (/shortlist) links will be added in Phases 6 & 7.
const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/admin", label: "Admin" },
] as const;

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const userLabel = user
    ? user.isAnonymous
      ? "Guest"
      : user.displayName || user.email || "Signed in"
    : null;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await logout();
      toast.success("Signed out");
      setMobileOpen(false);
      router.push("/login");
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg-0/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
        >
          <span className="font-display text-xl font-bold tracking-tight bg-gradient-to-r from-pink to-violet bg-clip-text text-transparent">
            Vespera
          </span>
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-pink shadow-[0_0_10px_var(--color-pink)]"
          />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-xl px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan",
                  active
                    ? "bg-surface text-text border border-border"
                    : "text-muted hover:text-text hover:bg-surface/60"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {loading ? (
            <Skeleton variant="rect" className="h-10 w-28" />
          ) : user ? (
            <>
              <span className="inline-flex min-h-11 max-w-[200px] items-center gap-2 rounded-xl border border-border bg-surface px-3 text-xs font-medium text-text">
                <UserRound className="h-3.5 w-3.5 shrink-0 text-cyan" aria-hidden="true" />
                <span className="truncate">{userLabel}</span>
              </span>
              <Button
                variant="secondary"
                size="sm"
                loading={signingOut}
                onClick={handleSignOut}
                leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
              >
                Sign out
              </Button>
            </>
          ) : (
            <Link
              href="/login"
              className={buttonStyles({ variant: "primary", size: "sm" })}
            >
              Sign in
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-text transition-colors hover:border-violet/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan md:hidden cursor-pointer"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-border bg-bg-1/95 px-4 py-4 backdrop-blur-xl md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan",
                    active
                      ? "bg-surface text-text border border-border"
                      : "text-muted hover:text-text hover:bg-surface/60"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-border pt-4">
            {loading ? (
              <Skeleton variant="rect" className="h-11 w-full" />
            ) : user ? (
              <div className="flex flex-col gap-3">
                <div className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-surface px-3.5 text-sm text-text">
                  <UserRound className="h-4 w-4 shrink-0 text-cyan" aria-hidden="true" />
                  <span className="truncate">{userLabel}</span>
                </div>
                <Button
                  variant="secondary"
                  fullWidth
                  loading={signingOut}
                  onClick={handleSignOut}
                  leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
                >
                  Sign out
                </Button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className={buttonStyles({
                  variant: "primary",
                  size: "md",
                  fullWidth: true,
                })}
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
