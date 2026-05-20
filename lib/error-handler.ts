import { NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import type { ApiErrorResponse } from "@/types";

const USER_MESSAGES: Record<string, string> = {
  unauthorized: "Please sign in to continue.",
  forbidden: "You don't have permission to perform this action.",
  validation: "Please check your input and try again.",
  rate_limit: "Too many requests. Please wait a moment and try again.",
  not_configured: "This feature is temporarily unavailable. Please try again later.",
  generation_failed: "Generation failed. Please try again.",
  content_policy: "Your request couldn't be processed due to content guidelines. Try rephrasing.",
  network: "A network error occurred. Check your connection and try again.",
  unknown: "Something went wrong. Please try again.",
};

export function getUserFriendlyMessage(
  error: unknown,
  fallback = USER_MESSAGES.unknown
): string {
  if (typeof error === "string") {
    return mapErrorString(error) ?? fallback;
  }

  if (error instanceof Error) {
    return mapErrorString(error.message) ?? fallback;
  }

  return fallback;
}

function mapErrorString(raw: string): string | null {
  const lower = raw.toLowerCase();

  if (lower.includes("unauthorized") || lower.includes("sign in")) {
    return USER_MESSAGES.unauthorized;
  }
  if (lower.includes("rate limit") || lower.includes("too many")) {
    return USER_MESSAGES.rate_limit;
  }
  if (lower.includes("validation") || lower.includes("required")) {
    return USER_MESSAGES.validation;
  }
  if (
    lower.includes("content policy") ||
    lower.includes("safety") ||
    lower.includes("content guidelines")
  ) {
    return USER_MESSAGES.content_policy;
  }
  if (lower.includes("not configured") || lower.includes("api key")) {
    return USER_MESSAGES.not_configured;
  }
  if (lower.includes("network") || lower.includes("fetch")) {
    return USER_MESSAGES.network;
  }
  if (lower.includes("generation failed") || lower.includes("failed to generate")) {
    return USER_MESSAGES.generation_failed;
  }

  if (raw.length <= 200 && !raw.includes("Error:")) {
    return raw;
  }

  return null;
}

export function apiErrorResponse(
  error: string,
  status: number,
  details?: string,
  userMessage?: string
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      error: userMessage ?? getUserFriendlyMessage(error, error),
      details: process.env.NODE_ENV === "development" ? details : undefined,
    },
    { status }
  );
}

export function handleApiException(
  context: string,
  err: unknown,
  fallbackMessage = USER_MESSAGES.unknown
): NextResponse<ApiErrorResponse> {
  const message = err instanceof Error ? err.message : String(err);
  logger.error(message, context, {
    stack: err instanceof Error ? err.stack : undefined,
  });

  return apiErrorResponse(
    fallbackMessage,
    500,
    message,
    getUserFriendlyMessage(err, fallbackMessage)
  );
}

/** Parse an API error response into a user-friendly message (client-side). */
export async function parseClientApiError(
  response: Response
): Promise<string> {
  try {
    const payload = (await response.json()) as ApiErrorResponse;
    const combined = payload.details
      ? `${payload.error}: ${payload.details}`
      : payload.error;
    return getUserFriendlyMessage(combined, payload.error);
  } catch {
    if (response.status === 401) return USER_MESSAGES.unauthorized;
    if (response.status === 429) return USER_MESSAGES.rate_limit;
    if (response.status >= 500) return USER_MESSAGES.generation_failed;
    return USER_MESSAGES.unknown;
  }
}

export { USER_MESSAGES };
