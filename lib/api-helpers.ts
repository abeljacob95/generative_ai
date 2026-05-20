import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { apiErrorResponse, USER_MESSAGES } from "@/lib/error-handler";
import { enforceRateLimit, type RateLimitAction } from "@/lib/rate-limiter";
import type { User } from "@supabase/supabase-js";

export async function prepareAuthenticatedRequest(
  action: RateLimitAction
): Promise<{ user: User } | NextResponse> {
  const auth = await requireAuth();
  if ("response" in auth) return auth.response;

  const limited = enforceRateLimit(auth.user.id, action);
  if (limited) return limited;

  return { user: auth.user };
}

export async function parseJsonBody(
  request: NextRequest
): Promise<{ body: unknown } | NextResponse> {
  try {
    const body = await request.json();
    return { body };
  } catch {
    return apiErrorResponse(
      USER_MESSAGES.validation,
      400,
      "Invalid JSON in request body"
    );
  }
}
