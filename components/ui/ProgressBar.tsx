"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface ProgressBarProps {
  active?: boolean;
  indeterminate?: boolean;
  value?: number;
  className?: string;
  label?: string;
}

export function ProgressBar({
  active = false,
  indeterminate = true,
  value = 0,
  className,
  label = "Loading",
}: ProgressBarProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active) {
      setProgress(0);
      return;
    }
    if (!indeterminate) {
      setProgress(value);
      return;
    }

    setProgress(12);
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 92) return p;
        return p + Math.random() * 8;
      });
    }, 400);

    return () => clearInterval(interval);
  }, [active, indeterminate, value]);

  if (!active) return null;

  return (
    <div
      className={cn("w-full animate-fade-in", className)}
      role="progressbar"
      aria-valuenow={indeterminate ? undefined : progress}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className={cn(
            "h-full rounded-full bg-indigo-600 transition-all duration-300 ease-out dark:bg-indigo-500",
            indeterminate && "animate-pulse"
          )}
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
      {label && (
        <p className="mt-1.5 text-xs text-muted">{label}</p>
      )}
    </div>
  );
}
