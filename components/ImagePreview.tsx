"use client";

import Image from "next/image";
import { memo } from "react";
import { PosterPreviewSkeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

export interface ImagePreviewProps {
  src: string | null;
  alt: string;
  aspectRatio?: number;
  isLoading?: boolean;
  emptyMessage?: string;
  className?: string;
}

export const ImagePreview = memo(function ImagePreview({
  src,
  alt,
  aspectRatio,
  isLoading = false,
  emptyMessage = "Generate a poster to see the preview",
  className,
}: ImagePreviewProps) {
  const isLocalPath = src?.startsWith("/");

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-xl border border-border bg-slate-50 dark:bg-slate-800/50 transition-colors duration-200",
        className
      )}
      style={aspectRatio ? { aspectRatio: String(aspectRatio) } : undefined}
    >
      {isLoading ? (
        <PosterPreviewSkeleton />
      ) : src ? (
        <div className="relative min-h-[200px] w-full animate-fade-in">
          {isLocalPath ? (
            <Image
              src={src}
              alt={alt}
              width={1080}
              height={1080}
              className="h-auto w-full object-contain"
              loading="lazy"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={alt}
              loading="lazy"
              decoding="async"
              className="h-auto w-full object-contain"
            />
          )}
        </div>
      ) : (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-2 p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-200/80 text-3xl dark:bg-slate-700/80">
            🖼️
          </div>
          <p className="text-sm text-muted">{emptyMessage}</p>
        </div>
      )}
    </div>
  );
});
