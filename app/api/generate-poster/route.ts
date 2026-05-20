import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { parseJsonBody, prepareAuthenticatedRequest } from "@/lib/api-helpers";
import {
  apiErrorResponse,
  handleApiException,
  USER_MESSAGES,
} from "@/lib/error-handler";
import { saveGeneratedPoster } from "@/lib/db";
import { logger } from "@/lib/logger";
import {
  buildDallePrompt,
  DALLE_SIZE_BY_POSTER,
  validateGeneratePosterInput,
} from "@/lib/poster-generation";
import { createPosterFilename, savePosterImage } from "@/lib/poster-storage";

const MODEL = "dall-e-3";
const QUALITY = "standard";

export async function POST(request: NextRequest) {
  const auth = await prepareAuthenticatedRequest("generate-poster");
  if (auth instanceof NextResponse) return auth;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === "your_key_here") {
    return apiErrorResponse(
      USER_MESSAGES.not_configured,
      503,
      "Set OPENAI_API_KEY"
    );
  }

  const parsed = await parseJsonBody(request);
  if (parsed instanceof NextResponse) return parsed;

  const { data, errors } = validateGeneratePosterInput(parsed.body);
  if (errors?.length || !data) {
    return apiErrorResponse(
      USER_MESSAGES.validation,
      400,
      errors?.join("; ")
    );
  }

  const client = new OpenAI({ apiKey });
  const prompt = buildDallePrompt(data);
  const dalleSize = DALLE_SIZE_BY_POSTER[data.size];

  try {
    logger.info("Generating poster", "generate-poster", {
      userId: auth.user.id,
      size: data.size,
    });

    const response = await client.images.generate({
      model: MODEL,
      prompt,
      n: 1,
      size: dalleSize,
      quality: QUALITY,
      response_format: "url",
    });

    const firstImage = response.data?.[0];
    const imageUrl = firstImage?.url;
    if (!imageUrl) {
      return apiErrorResponse(
        USER_MESSAGES.generation_failed,
        502,
        "No image URL returned"
      );
    }

    const imageResponse = await fetch(imageUrl);
    if (!imageResponse.ok) {
      return apiErrorResponse(
        USER_MESSAGES.generation_failed,
        502,
        `Download failed: HTTP ${imageResponse.status}`
      );
    }

    const buffer = Buffer.from(await imageResponse.arrayBuffer());
    const filename = createPosterFilename("png");
    const imagePath = await savePosterImage(buffer, filename);
    const recordId = await saveGeneratedPoster(data, imagePath, auth.user.id);

    logger.info("Poster generated", "generate-poster", {
      userId: auth.user.id,
      imagePath,
    });

    return NextResponse.json({
      success: true,
      imagePath,
      revisedPrompt: firstImage?.revised_prompt,
      recordId,
    });
  } catch (err) {
    if (err instanceof OpenAI.APIError) {
      const message = err.message ?? "OpenAI API error";
      const isContentPolicy =
        message.toLowerCase().includes("content policy") ||
        message.toLowerCase().includes("safety") ||
        err.code === "content_policy_violation";

      const status = isContentPolicy
        ? 400
        : err.status === 429
          ? 429
          : err.status === 401
            ? 503
            : err.status && err.status >= 400 && err.status < 500
              ? 400
              : 502;

      return apiErrorResponse(
        isContentPolicy ? USER_MESSAGES.content_policy : USER_MESSAGES.generation_failed,
        status,
        message
      );
    }
    return handleApiException("generate-poster", err);
  }
}
