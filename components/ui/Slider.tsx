"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export interface SliderProps {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}

export function Slider({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  formatValue = (v) => String(v),
  hint,
  disabled = false,
  className,
}: SliderProps) {
  const inputId = useId();
  const safeSpan = Math.max(max - min, 1);
  const percent = Math.min(100, Math.max(0, ((value - min) / safeSpan) * 100));

  return (
    <div className={cn("space-y-2", disabled && "opacity-55", className)}>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={inputId} className="text-sm font-medium text-text">
          {label}
        </label>
        <span className="text-sm font-semibold text-cyan tabular-nums">
          {formatValue(value)}
        </span>
      </div>

      <div className="relative flex h-11 items-center">
        <div className="h-1.5 w-full rounded-full bg-white/10" aria-hidden="true">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet to-cyan"
            style={{ width: `${percent}%` }}
          />
        </div>
        <input
          id={inputId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value))}
          className="vespera-range absolute inset-0 h-11 w-full"
        />
      </div>

      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

export interface RangeSliderProps {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  formatValue?: (value: number) => string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}

export function RangeSlider({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  formatValue = (v) => String(v),
  hint,
  disabled = false,
  className,
}: RangeSliderProps) {
  const baseId = useId();
  const [activeThumb, setActiveThumb] = useState<"min" | "max">("max");
  const [minVal, maxVal] = value;
  const safeSpan = Math.max(max - min, 1);
  const leftPercent = Math.min(100, Math.max(0, ((minVal - min) / safeSpan) * 100));
  const rightPercent = Math.min(100, Math.max(0, ((maxVal - min) / safeSpan) * 100));

  const handleMinChange = (next: number) => {
    const clamped = Math.min(next, maxVal - step);
    onChange([Math.max(min, clamped), maxVal]);
  };

  const handleMaxChange = (next: number) => {
    const clamped = Math.max(next, minVal + step);
    onChange([minVal, Math.min(max, clamped)]);
  };

  return (
    <div className={cn("space-y-2", disabled && "opacity-55", className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-text">{label}</span>
        <span className="text-sm font-semibold text-cyan tabular-nums">
          {formatValue(minVal)} – {formatValue(maxVal)}
        </span>
      </div>

      <div className="relative flex h-11 items-center">
        <div className="h-1.5 w-full rounded-full bg-white/10" aria-hidden="true">
          <div
            className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-gradient-to-r from-violet to-cyan"
            style={{
              left: `${leftPercent}%`,
              width: `${Math.max(0, rightPercent - leftPercent)}%`,
            }}
          />
        </div>

        <input
          id={`${baseId}-min`}
          aria-label={`${label} minimum`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={minVal}
          disabled={disabled}
          onPointerDown={() => setActiveThumb("min")}
          onFocus={() => setActiveThumb("min")}
          onChange={(e) => handleMinChange(Number(e.target.value))}
          className={cn(
            "vespera-range pointer-events-none absolute inset-0 h-11 w-full [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto",
            activeThumb === "min" ? "z-20" : "z-10"
          )}
        />
        <input
          id={`${baseId}-max`}
          aria-label={`${label} maximum`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={maxVal}
          disabled={disabled}
          onPointerDown={() => setActiveThumb("max")}
          onFocus={() => setActiveThumb("max")}
          onChange={(e) => handleMaxChange(Number(e.target.value))}
          className={cn(
            "vespera-range pointer-events-none absolute inset-0 h-11 w-full [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto",
            activeThumb === "max" ? "z-20" : "z-10"
          )}
        />
      </div>

      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}
