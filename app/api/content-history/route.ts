import { NextRequest, NextResponse } from "next/server";
import { prepareAuthenticatedRequest } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/env";
import {
  apiErrorResponse,
  handleApiException,
  USER_MESSAGES,
} from "@/lib/error-handler";
import { sanitizeSearchInput } from "@/lib/sanitize";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 10;

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return apiErrorResponse(USER_MESSAGES.not_configured, 503);
  }

  const auth = await prepareAuthenticatedRequest("history-read");
  if (auth instanceof NextResponse) return auth;

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const search = sanitizeSearchInput(searchParams.get("search") ?? "");
  const contentType = searchParams.get("contentType") ?? "";
  const tone = searchParams.get("tone") ?? "";

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  try {
    const supabase = await createClient();
    let query = supabase
      .from("generated_contents")
      .select("*", { count: "exact" })
      .eq("user_id", auth.user.id);

    if (search) {
      query = query.or(
        `topic.ilike.%${search}%,generated_text.ilike.%${search}%`
      );
    }
    if (contentType) query = query.eq("content_type", contentType);
    if (tone) query = query.eq("tone", tone);

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      return apiErrorResponse(
        USER_MESSAGES.unknown,
        500,
        error.message
      );
    }

    const total = count ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    return NextResponse.json({
      success: true,
      items: data ?? [],
      page,
      pageSize: PAGE_SIZE,
      total,
      totalPages,
    });
  } catch (err) {
    return handleApiException("content-history", err);
  }
}
