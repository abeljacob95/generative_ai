import { NextResponse } from "next/server";
import {
  isSupabaseConfigured,
} from "@/lib/env";
import { logger } from "@/lib/logger";

function isKeyConfigured(key: string | undefined, placeholder: string): boolean {
  return Boolean(key && key !== placeholder && key.length > 0);
}

export async function GET() {
  const health = {
    status: "ok" as const,
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV ?? "development",
    services: {
      supabase: isSupabaseConfigured(),
      anthropic: isKeyConfigured(
        process.env.ANTHROPIC_API_KEY,
        "your_key_here"
      ),
      openai: isKeyConfigured(process.env.OPENAI_API_KEY, "your_key_here"),
    },
  };

  const allConfigured = Object.values(health.services).every(Boolean);

  logger.info("Health check", "api/health", health.services);

  return NextResponse.json(
    {
      ...health,
      ready: allConfigured,
    },
    { status: allConfigured ? 200 : 503 }
  );
}
