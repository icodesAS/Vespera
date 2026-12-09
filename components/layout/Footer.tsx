import Link from "next/link";

const FOOTER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/login", label: "Sign in" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-border bg-bg-1/40">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2">
            <span className="font-display text-lg font-bold tracking-tight bg-gradient-to-r from-pink to-violet bg-clip-text text-transparent">
              Vespera
            </span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-pink shadow-[0_0_8px_var(--color-pink)]"
            />
          </div>
          <p className="text-sm text-muted">
            Evening light. Exceptional homes.
          </p>
          <p className="text-xs text-muted/80">
            Demo rental listings for portfolio demonstration only.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:items-end">
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-1">
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                {item.label}
              </Link>
            ))}
            <a
              href="https://github.com/icodesAS/Vespera"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            >
              GitHub
            </a>
          </nav>

          <p className="text-xs text-muted/80">
            Built with Next.js, React, Tailwind CSS, Firebase, and Gemini AI
          </p>
        </div>
      </div>
    </footer>
  );
}
