"use client";

import { memo } from "react";
import { cn } from "@/lib/utils";

interface ExamplePromptChipsProps {
  label?: string;
  examples: string[];
  onSelect: (value: string) => void;
  className?: string;
}

export const ExamplePromptChips = memo(function ExamplePromptChips({
  label = "Try an example",
  examples,
  onSelect,
  className,
}: ExamplePromptChipsProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <p className="text-xs font-medium text-muted">{label}</p>
      <div className="flex flex-wrap gap-2">
        {examples.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => onSelect(example)}
            className={cn(
              "rounded-full border border-border bg-slate-50 px-3 py-1 text-xs text-slate-700",
              "transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800",
              "dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/50"
            )}
          >
            {example.length > 42 ? `${example.slice(0, 42)}…` : example}
          </button>
        ))}
      </div>
    </div>
  );
});
