import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

export const metadata = {
  title: "Documentation | AI Content Studio",
  description: "Guides, prompt tips, and FAQs for AI Content Studio",
};

const CONTENT_TIPS = [
  "Be specific about your topic — include product names, dates, or key points.",
  "Choose a tone that matches your audience (professional for B2B, casual for social).",
  "Use Target Audience to tailor vocabulary and examples.",
  "Start with Short length to iterate quickly, then switch to Long for final drafts.",
  "Click example chips to pre-fill the topic field with proven prompts.",
];

const POSTER_TIPS = [
  "Describe visual elements: colors, composition, mood, and style explicitly.",
  "Mention typography style if important (bold sans-serif, elegant serif, etc.).",
  "Avoid copyrighted characters, logos, or real people in descriptions.",
  "Use the text overlay for headlines — keep DALL·E prompts focused on visuals.",
  "Try different color schemes if results feel off-brand.",
];

const FAQS = [
  {
    q: "Do I need an account?",
    a: "Yes. Sign up with email and password to use the generators and save history to your account.",
  },
  {
    q: "Why was my poster rejected?",
    a: "OpenAI content policy may block certain prompts. Rephrase to avoid violence, explicit content, or trademarked material.",
  },
  {
    q: "Where is my history stored?",
    a: "Generations are saved in Supabase, scoped to your user account with row-level security.",
  },
  {
    q: "Can I edit generated content?",
    a: "Yes. Copy the output and edit in any editor, or regenerate with adjusted settings.",
  },
  {
    q: "What are the rate limits?",
    a: "Content: 10/min, Posters: 5/min, Overlays: 20/min per user. Wait a minute if you hit the limit.",
  },
  {
    q: "How do I deploy this app?",
    a: "See README.md for Vercel deployment. Set all environment variables in your hosting dashboard.",
  },
];

export default function DocsPage() {
  return (
    <AppShell className="bg-background">
      <div className="page-container max-w-4xl">
        <header className="mb-10 animate-slide-up">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
            Documentation
          </h1>
          <p className="mt-2 text-muted">
            Learn how to get the best results from AI Content Studio.
          </p>
        </header>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Content Generator</CardTitle>
              <CardDescription>
                Generate blog posts, emails, social copy, and product descriptions
                with Claude.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ol className="list-decimal space-y-2 pl-5 text-sm text-muted">
                <li>Sign in and open Content Generator from the nav or homepage.</li>
                <li>Enter a topic, select content type, tone, and length.</li>
                <li>Optionally add a target audience for tailored messaging.</li>
                <li>Click Generate Content and review, copy, or download the result.</li>
                <li>View past generations under Content → history or the user menu.</li>
              </ol>
              <div>
                <h3 className="mb-2 text-sm font-semibold text-foreground">
                  Prompt tips
                </h3>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
                  {CONTENT_TIPS.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Poster Generator</CardTitle>
              <CardDescription>
                Create visuals with DALL·E 3 and add text overlays.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ol className="list-decimal space-y-2 pl-5 text-sm text-muted">
                <li>Enter a poster title and a detailed visual description.</li>
                <li>Pick style, color scheme, and output size.</li>
                <li>Generate, then download as PNG/JPG or add a text overlay.</li>
                <li>Use the overlay modal to customize font, size, color, and position.</li>
              </ol>
              <div>
                <h3 className="mb-2 text-sm font-semibold text-foreground">
                  Prompt tips
                </h3>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
                  {POSTER_TIPS.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Frequently asked questions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {FAQS.map((faq) => (
                <div key={faq.q} className="border-b border-border pb-4 last:border-0">
                  <h3 className="font-medium text-foreground">{faq.q}</h3>
                  <p className="mt-1 text-sm text-muted">{faq.a}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick links</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-4 text-sm">
              <Link href="/content-generator" className="text-indigo-600 hover:underline dark:text-indigo-400">
                Content Generator →
              </Link>
              <Link href="/poster-generator" className="text-indigo-600 hover:underline dark:text-indigo-400">
                Poster Generator →
              </Link>
              <Link href="/api/health" className="text-indigo-600 hover:underline dark:text-indigo-400">
                API Health Check →
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
