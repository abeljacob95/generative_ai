import Link from "next/link";
import { cn } from "@/lib/utils";

interface GeneratorPageHeaderProps {
  title: string;
  description: string;
  historyHref: string;
  historyLabel?: string;
  light?: boolean;
}

export function GeneratorPageHeader({
  title,
  description,
  historyHref,
  historyLabel = "View History",
  light = false,
}: GeneratorPageHeaderProps) {
  return (
    <header
      className={cn(
        "mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between animate-slide-up"
      )}
    >
      <div>
        <h1
          className={cn(
            "text-3xl font-bold tracking-tight sm:text-4xl",
            light ? "text-white" : "text-foreground"
          )}
        >
          {title}
        </h1>
        <p
          className={cn(
            "mt-2 max-w-2xl",
            light ? "text-blue-100/90" : "text-muted"
          )}
        >
          {description}
        </p>
      </div>
      <Link
        href={historyHref}
        className={cn(
          "inline-flex items-center justify-center rounded-lg border px-4 py-2 text-sm font-medium backdrop-blur-sm transition-colors",
          light
            ? "border-white/30 bg-white/10 text-white hover:bg-white/20"
            : "border-border bg-card text-foreground hover:bg-slate-50 dark:hover:bg-slate-800"
        )}
      >
        {historyLabel}
      </Link>
    </header>
  );
}
