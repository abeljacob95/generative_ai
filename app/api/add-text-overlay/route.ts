import { NextRequest, NextResponse } from "next/server";
import { parseJsonBody, prepareAuthenticatedRequest } from "@/lib/api-helpers";
import {
  apiErrorResponse,
  handleApiException,
  USER_MESSAGES,
} from "@/lib/error-handler";
import { logger } from "@/lib/logger";
import {
  applyTextOverlay,
  validateTextOverlayInput,
} from "@/lib/text-overlay-server";

export async function POST(request: NextRequest) {
  const auth = await prepareAuthenticatedRequest("add-text-overlay");
  if (auth instanceof NextResponse) return auth;

  const parsed = await parseJsonBody(request);
  if (parsed instanceof NextResponse) return parsed;

  const { data, errors } = validateTextOverlayInput(parsed.body);
  if (errors?.length || !data) {
    return apiErrorResponse(
      USER_MESSAGES.validation,
      400,
      errors?.join("; ")
    );
  }

  try {
    logger.info("Applying text overlay", "add-text-overlay", {
      userId: auth.user.id,
    });
    const imagePath = await applyTextOverlay(data);
    return NextResponse.json({ success: true, imagePath });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    if (message === "Invalid image path") {
      return apiErrorResponse(USER_MESSAGES.validation, 400, message);
    }
    return handleApiException("add-text-overlay", err);
  }
}
