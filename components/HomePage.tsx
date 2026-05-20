"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

const STATS = [
  { value: "4+", label: "Content formats" },
  { value: "5", label: "Poster styles" },
  { value: "∞", label: "Generations saved" },
  { value: "<30s", label: "Avg. generation" },
];

const FEATURES = [
  {
    icon: "✍️",
    title: "AI Content Writer",
    description:
      "Blog posts, emails, social captions, and product copy tailored to your tone and audience.",
    href: "/content-generator",
    color: "from-blue-500/20 to-indigo-500/20",
  },
  {
    icon: "🎨",
    title: "Poster Designer",
    description:
      "DALL·E-powered visuals with custom styles, sizes, and text overlays for any campaign.",
    href: "/poster-generator",
    color: "from-purple-500/20 to-pink-500/20",
  },
  {
    icon: "📚",
    title: "Saved History",
    description:
      "Every generation is stored to your account. Search, filter, and revisit past work anytime.",
    href: "/content-generator/history",
    color: "from-emerald-500/20 to-teal-500/20",
  },
  {
    icon: "🔒",
    title: "Secure & Private",
    description:
      "Your data is scoped to your account with row-level security. Only you see your creations.",
    href: "/signup",
    color: "from-amber-500/20 to-orange-500/20",
  },
];

export function HomePage() {
  const { user, loading } = useAuth();

  return (
    <AppShell hero>
      <section className="page-container pb-12 pt-4 text-center animate-fade-in">
        <p className="mb-4 inline-block rounded-full border border-white/25 bg-white/10 px-4 py-1 text-sm text-blue-100">
          Powered by Claude & DALL·E 3
        </p>
        <h1 className="text-balance text-4xl font-bold tracking-tight text-white sm:text-6xl">
          Create content & posters in seconds
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-blue-100/90">
          AI Content Studio helps marketers and creators generate compelling copy
          and stunning visuals — all in one place.
        </p>
        {!loading && (
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            {user ? (
              <>
                <Link href="/content-generator">
                  <Button size="lg">Start writing</Button>
                </Link>
                <Link href="/poster-generator">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/40 bg-transparent text-white hover:bg-white/10"
                  >
                    Design a poster
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/signup">
                  <Button size="lg">Get started free</Button>
                </Link>
                <Link href="/login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/40 bg-transparent text-white hover:bg-white/10"
                  >
                    Sign in
                  </Button>
                </Link>
              </>
            )}
          </div>
        )}
      </section>

      <section className="border-y border-white/10 bg-white/5 py-10 backdrop-blur-sm">
        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-8 px-6 sm:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-3xl font-bold text-white">{stat.value}</p>
              <p className="mt-1 text-sm text-blue-200/80">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="page-container py-16">
        <h2 className="mb-10 text-center text-2xl font-semibold text-white sm:text-3xl">
          Everything you need to ship faster
        </h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <Link
              key={feature.title}
              href={user || feature.href === "/signup" ? feature.href : "/login"}
              className={cn(
                "group block rounded-2xl border border-white/20 bg-gradient-to-br p-6 backdrop-blur-md",
                "transition-all duration-300 hover:scale-[1.02] hover:border-white/30 hover:shadow-2xl",
                feature.color
              )}
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-2xl">
                {feature.icon}
              </div>
              <h3 className="mb-2 text-xl font-semibold text-white">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-blue-100/80">
                {feature.description}
              </p>
              <span className="mt-4 inline-flex items-center text-sm font-medium text-white transition-transform group-hover:translate-x-1">
                Learn more →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="page-container pb-20">
        <div className="rounded-2xl border border-white/20 bg-white/10 px-8 py-12 text-center backdrop-blur-md">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Ready to create?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-blue-100/90">
            Join AI Content Studio and start generating professional content and
            posters today.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href={user ? "/content-generator" : "/signup"}>
              <Button size="lg">
                {user ? "Open Content Generator" : "Create free account"}
              </Button>
            </Link>
            {!user && (
              <Link href="/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/40 bg-transparent text-white hover:bg-white/10"
                >
                  I already have an account
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
