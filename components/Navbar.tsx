"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/docs", label: "Docs" },
  { href: "/content-generator", label: "Content", auth: true },
  { href: "/poster-generator", label: "Posters", auth: true },
];

export function Navbar({ transparent = false }: { transparent?: boolean }) {
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  const handleSignOut = useCallback(async () => {
    await signOut();
    setMenuOpen(false);
  }, [signOut]);

  const isSticky = scrolled || !transparent;
  const lightOnHero = transparent && !scrolled;

  const linkClass = (href: string) =>
    cn(
      "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
      lightOnHero
        ? pathname === href
          ? "bg-white/20 text-white"
          : "text-blue-100 hover:bg-white/10 hover:text-white"
        : pathname === href
          ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
    );

  const visibleLinks = NAV_LINKS.filter((l) => !l.auth || user);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        isSticky
          ? "border-b border-border shadow-sm backdrop-blur-md"
          : "border-b border-transparent",
        isSticky
          ? lightOnHero
            ? "bg-[var(--nav-bg)]"
            : "bg-[var(--nav-bg)]"
          : "bg-transparent"
      )}
      style={
        isSticky && !lightOnHero
          ? undefined
          : lightOnHero
            ? undefined
            : undefined
      }
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className={cn(
            "flex items-center gap-2 font-semibold tracking-tight transition-opacity hover:opacity-90",
            lightOnHero ? "text-white" : "text-foreground"
          )}
        >
          <span
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg text-sm",
              lightOnHero
                ? "bg-white/20 text-white"
                : "bg-indigo-600 text-white dark:bg-indigo-500"
            )}
          >
            AI
          </span>
          <span className="hidden sm:inline">Content Studio</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {visibleLinks.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle
            className={
              lightOnHero
                ? "border-white/30 bg-white/10 text-white hover:bg-white/20 dark:hover:bg-white/20"
                : undefined
            }
          />

          {!loading && (
            <>
              {user ? (
                <div className="relative hidden md:block">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((o) => !o)}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors",
                      lightOnHero
                        ? "border-white/30 bg-white/10 text-white hover:bg-white/20"
                        : "border-border bg-card text-foreground hover:bg-slate-50 dark:hover:bg-slate-800"
                    )}
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-medium text-white">
                      {user.email?.[0]?.toUpperCase() ?? "U"}
                    </span>
                    <span className="max-w-[140px] truncate">
                      {user.email?.split("@")[0]}
                    </span>
                    <svg className="h-4 w-4 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 mt-2 w-52 animate-fade-in rounded-xl border border-border bg-card py-1 shadow-xl">
                      <p className="truncate px-4 py-2 text-xs text-muted">{user.email}</p>
                      <hr className="border-border" />
                      <Link
                        href="/content-generator/history"
                        className="block px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Content history
                      </Link>
                      <Link
                        href="/poster-generator/history"
                        className="block px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Poster history
                      </Link>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        Log out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden items-center gap-2 md:flex">
                  <Link href="/login">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className={
                        lightOnHero
                          ? "border-white/30 bg-white/10 text-white hover:bg-white/20"
                          : undefined
                      }
                    >
                      Sign in
                    </Button>
                  </Link>
                  <Link href="/signup">
                    <Button type="button" size="sm">
                      Sign up
                    </Button>
                  </Link>
                </div>
              )}
            </>
          )}

          <button
            type="button"
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-lg md:hidden",
              lightOnHero
                ? "text-white hover:bg-white/10"
                : "text-foreground hover:bg-slate-100 dark:hover:bg-slate-800"
            )}
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div
          className={cn(
            "animate-slide-up border-t px-4 py-4 md:hidden",
            lightOnHero
              ? "border-white/20 bg-indigo-900/95 text-white"
              : "border-border bg-card"
          )}
        >
          <div className="flex flex-col gap-1">
            {visibleLinks.map((link) => (
              <Link key={link.href} href={link.href} className={linkClass(link.href)}>
                {link.label}
              </Link>
            ))}
            {!loading && !user && (
              <>
                <Link href="/login" className={linkClass("/login")}>
                  Sign in
                </Link>
                <Link href="/signup" className={linkClass("/signup")}>
                  Sign up
                </Link>
              </>
            )}
            {user && (
              <>
                <p className="px-3 py-2 text-xs opacity-70">{user.email}</p>
                <Link href="/content-generator/history" className={linkClass("/content-generator/history")}>
                  Content history
                </Link>
                <Link href="/poster-generator/history" className={linkClass("/poster-generator/history")}>
                  Poster history
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-lg px-3 py-2 text-left text-sm text-red-400"
                >
                  Log out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
