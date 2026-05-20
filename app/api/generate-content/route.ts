import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { parseJsonBody, prepareAuthenticatedRequest } from "@/lib/api-helpers";
import {
  buildContentPrompt,
  getContentStats,
  validateGenerateContentInput,
} from "@/lib/content-generation";
import {
  apiErrorResponse,
  handleApiException,
  USER_MESSAGES,
} from "@/lib/error-handler";
import { saveGeneratedContent } from "@/lib/db";
import { logger } from "@/lib/logger";

const MODEL = "claude-sonnet-4-20250514";
const MAX_TOKENS = 4000;

function extractTextContent(
  content: Anthropic.Messages.Message["content"]
): string {
  return content
    .filter((block) => block.type === "text")
    .map((block) => ("text" in block ? block.text : ""))
    .join("\n")
    .trim();
}

export async function POST(request: NextRequest) {
  const auth = await prepareAuthenticatedRequest("generate-content");
  if (auth instanceof NextResponse) return auth;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === "your_key_here") {
    return apiErrorResponse(
      USER_MESSAGES.not_configured,
      503,
      "Set ANTHROPIC_API_KEY"
    );
  }

  const parsed = await parseJsonBody(request);
  if (parsed instanceof NextResponse) return parsed;

  const { data, errors } = validateGenerateContentInput(parsed.body);
  if (errors?.length || !data) {
    return apiErrorResponse(
      USER_MESSAGES.validation,
      400,
      errors?.join("; ")
    );
  }

  const client = new Anthropic({ apiKey });
  const prompt = buildContentPrompt(data);

  try {
    logger.info("Generating content", "generate-content", {
      userId: auth.user.id,
      contentType: data.contentType,
    });

    const message = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [{ role: "user", content: prompt }],
    });

    const content = extractTextContent(message.content);
    if (!content) {
      return apiErrorResponse(
        USER_MESSAGES.generation_failed,
        502,
        "Empty model response"
      );
    }

    const { wordCount, characterCount } = getContentStats(content);
    const recordId = await saveGeneratedContent(
      data,
      content,
      wordCount,
      auth.user.id
    );

    logger.info("Content generated", "generate-content", {
      userId: auth.user.id,
      wordCount,
    });

    return NextResponse.json({
      success: true,
      content,
      wordCount,
      characterCount,
      recordId,
    });
  } catch (err) {
    if (err instanceof Anthropic.APIError) {
      const status = err.status ?? 502;
      const clientStatus =
        status === 401 ? 503 : status === 429 ? 429 : status >= 500 ? 502 : 400;
      return apiErrorResponse(
        USER_MESSAGES.generation_failed,
        clientStatus,
        err.message
      );
    }
    return handleApiException("generate-content", err);
  }
}
