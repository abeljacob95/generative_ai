import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "rounded-lg bg-slate-200 dark:bg-slate-700 animate-pulse",
        className
      )}
      aria-hidden="true"
    />
  );
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn("h-4", i === lines - 1 ? "w-4/5" : "w-full")}
        />
      ))}
    </div>
  );
}

export function ContentOutputSkeleton() {
  return (
    <div className="space-y-3 rounded-lg border border-border bg-card p-4 animate-fade-in">
      <Skeleton className="h-5 w-1/3" />
      <SkeletonText lines={8} />
      <div className="flex gap-4 pt-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-20" />
      </div>
    </div>
  );
}

export function PosterPreviewSkeleton() {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center gap-4 rounded-xl border border-border bg-slate-100 dark:bg-slate-800/50 p-8">
      <Skeleton className="h-48 w-full max-w-md" />
      <Skeleton className="h-4 w-40" />
    </div>
  );
}
