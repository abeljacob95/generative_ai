import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { apiErrorResponse, USER_MESSAGES } from "@/lib/error-handler";
import type { ApiErrorResponse } from "@/types";
import type { User } from "@supabase/supabase-js";

export async function getAuthUser(): Promise<User | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export function unauthorizedResponse(): NextResponse<ApiErrorResponse> {
  return apiErrorResponse(USER_MESSAGES.unauthorized, 401);
}

export async function requireAuth(): Promise<
  { user: User } | { response: NextResponse<ApiErrorResponse> }
> {
  const user = await getAuthUser();
  if (!user) {
    return { response: unauthorizedResponse() };
  }
  return { user };
}
