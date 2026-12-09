import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type GlassCardPadding = "none" | "sm" | "md" | "lg";

export interface GlassCardProps {
  children: ReactNode;
  className?: string;
  padding?: GlassCardPadding;
  interactive?: boolean;
  as?: "div" | "section" | "article";
}

const PADDING_CLASSES: Record<GlassCardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export function GlassCard({
  children,
  className,
  padding = "md",
  interactive = false,
  as: Component = "div",
}: GlassCardProps) {
  return (
    <Component
      className={cn(
        "bg-surface backdrop-blur-xl border border-border rounded-card shadow-[0_8px_40px_rgb(124_92_255/0.15)]",
        interactive &&
          "transition-[border-color,box-shadow,transform] duration-200 hover:border-violet/45 hover:shadow-[0_12px_48px_rgb(124_92_255/0.26)]",
        PADDING_CLASSES[padding],
        className
      )}
    >
      {children}
    </Component>
  );
}
