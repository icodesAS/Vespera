import type { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ChipVariant = "default" | "violet" | "cyan" | "like" | "skip" | "amber";
export type ChipSize = "sm" | "md";

export interface ChipProps {
  children: ReactNode;
  variant?: ChipVariant;
  size?: ChipSize;
  selected?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  onClick?: () => void;
  onRemove?: () => void;
  removeLabel?: string;
  className?: string;
}

const VARIANT_CLASSES: Record<ChipVariant, string> = {
  default: "bg-surface border-border text-text",
  violet: "bg-violet/15 border-violet/40 text-text",
  cyan: "bg-cyan/15 border-cyan/40 text-cyan",
  like: "bg-like/15 border-like/40 text-like",
  skip: "bg-skip/15 border-skip/40 text-skip",
  amber: "bg-amber/15 border-amber/40 text-amber",
};

const SELECTED_CLASSES =
  "bg-violet/25 border-violet text-text shadow-[0_0_20px_rgb(124_92_255/0.3)]";

export function Chip({
  children,
  variant = "default",
  size = "md",
  selected = false,
  disabled = false,
  icon,
  onClick,
  onRemove,
  removeLabel = "Remove item",
  className,
}: ChipProps) {
  const isInteractive = typeof onClick === "function";

  const sharedClasses = cn(
    "inline-flex items-center gap-2 rounded-full border font-medium transition-colors duration-200",
    size === "sm" ? "px-3 py-1 text-xs" : "px-3.5 py-1.5 text-sm",
    isInteractive && "min-h-11 px-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-bg-0 hover:border-violet/60",
    selected ? SELECTED_CLASSES : VARIANT_CLASSES[variant],
    disabled && "opacity-50 cursor-not-allowed pointer-events-none",
    className
  );

  if (isInteractive) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={selected}
        className={sharedClasses}
      >
        {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
        <span>{children}</span>
      </button>
    );
  }

  return (
    <span className={cn(sharedClasses, onRemove && "pr-1.5")}>
      {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
      <span>{children}</span>
      {onRemove && !disabled && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-white/10 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </span>
  );
}
