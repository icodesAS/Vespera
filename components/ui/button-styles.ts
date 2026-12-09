import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "like" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-[transform,opacity,background-color,border-color,box-shadow] duration-200 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-bg-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-violet to-pink text-text shadow-[0_8px_28px_rgb(124_92_255/0.35)] hover:shadow-[0_10px_34px_rgb(255_79_216/0.4)] hover:brightness-110",
  secondary:
    "bg-surface backdrop-blur-xl border border-border text-text hover:bg-white/10 hover:border-violet/50",
  ghost:
    "bg-transparent text-muted hover:text-text hover:bg-surface",
  like:
    "bg-like/15 border border-like/40 text-like hover:bg-like/25 hover:border-like/70",
  danger:
    "bg-skip/15 border border-skip/40 text-skip hover:bg-skip/25 hover:border-skip/70",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-11 px-3.5 text-sm",
  md: "min-h-11 px-5 text-sm",
  lg: "min-h-12 px-6 text-base",
  icon: "h-11 w-11 p-0",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}): string {
  return cn(
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth && "w-full",
    className
  );
}
