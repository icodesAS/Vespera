import { cn } from "@/lib/utils";

export type SkeletonVariant = "line" | "card" | "circle" | "rect";

export interface SkeletonProps {
  variant?: SkeletonVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<SkeletonVariant, string> = {
  line: "h-4 w-full rounded-lg",
  card: "h-48 w-full rounded-card",
  circle: "h-11 w-11 rounded-full",
  rect: "h-11 w-full rounded-xl",
};

export function Skeleton({ variant = "line", className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "bg-surface border border-border/50 motion-safe:animate-pulse",
        VARIANT_CLASSES[variant],
        className
      )}
    />
  );
}

/**
 * Calm dark-glass page skeleton shown by RequireAuth while Firebase checks session state.
 */
export function AuthSkeleton() {
  return (
    <div
      role="status"
      aria-label="Checking your session"
      className="min-h-screen bg-bg-0 text-text flex flex-col"
    >
      <div className="border-b border-border bg-bg-0/80 px-4 py-3">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between">
          <Skeleton variant="rect" className="h-8 w-28" />
          <div className="flex items-center gap-3">
            <Skeleton variant="rect" className="hidden h-9 w-20 sm:block" />
            <Skeleton variant="rect" className="h-9 w-24" />
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-center gap-6 px-4 py-12">
        <div className="space-y-3">
          <Skeleton variant="line" className="h-4 w-32" />
          <Skeleton variant="line" className="h-9 w-72 max-w-full" />
          <Skeleton variant="line" className="h-4 w-96 max-w-full" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton variant="card" className="h-64" />
          <Skeleton variant="card" className="hidden h-64 md:block" />
          <Skeleton variant="card" className="hidden h-64 lg:block" />
        </div>
      </div>
    </div>
  );
}
