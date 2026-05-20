import { NextRequest, NextResponse } from "next/server";
import { prepareAuthenticatedRequest } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/env";
import {
  apiErrorResponse,
  handleApiException,
  USER_MESSAGES,
} from "@/lib/error-handler";
import { createClient } from "@/lib/supabase/server";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isSupabaseConfigured()) {
    return apiErrorResponse(USER_MESSAGES.not_configured, 503);
  }

  const auth = await prepareAuthenticatedRequest("history-delete");
  if (auth instanceof NextResponse) return auth;

  const { id } = params;
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
    return apiErrorResponse(USER_MESSAGES.validation, 400, "Invalid id");
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("generated_contents")
      .delete()
      .eq("id", id)
      .eq("user_id", auth.user.id);

    if (error) {
      return apiErrorResponse(USER_MESSAGES.unknown, 500, error.message);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiException("content-history/delete", err);
  }
}
