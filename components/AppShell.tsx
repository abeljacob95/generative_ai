"use client";

import { Navbar } from "@/components/Navbar";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: React.ReactNode;
  /** Transparent navbar over gradient hero */
  hero?: boolean;
  className?: string;
}

export function AppShell({ children, hero = false, className }: AppShellProps) {
  return (
    <div
      className={cn(
        "min-h-screen flex flex-col",
        hero ? "gradient-hero" : "bg-background",
        className
      )}
    >
      <Navbar transparent={hero} />
      <main className="flex-1">{children}</main>
    </div>
  );
}
