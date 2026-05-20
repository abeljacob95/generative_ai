import { countWords } from "@/lib/utils";
import { sanitizeText } from "@/lib/sanitize";

export const CONTENT_TYPES = [
  "blog-post",
  "social-media",
  "product-description",
  "email",
] as const;

export const TONES = [
  "professional",
  "casual",
  "friendly",
  "formal",
  "persuasive",
] as const;

export const LENGTHS = ["short", "medium", "long"] as const;

export type ContentType = (typeof CONTENT_TYPES)[number];
export type ContentTone = (typeof TONES)[number];
export type ContentLength = (typeof LENGTHS)[number];

export interface GenerateContentInput {
  topic: string;
  contentType: ContentType;
  tone: ContentTone;
  length: ContentLength;
  targetAudience?: string;
}

const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  "blog-post": "blog post",
  "social-media": "social media post",
  "product-description": "product description",
  email: "email",
};

const LENGTH_GUIDANCE: Record<ContentLength, string> = {
  short: "approximately 150 words",
  medium: "approximately 400 words",
  long: "approximately 800 words",
};

export function isContentType(value: string): value is ContentType {
  return (CONTENT_TYPES as readonly string[]).includes(value);
}

export function isTone(value: string): value is ContentTone {
  return (TONES as readonly string[]).includes(value);
}

export function isLength(value: string): value is ContentLength {
  return (LENGTHS as readonly string[]).includes(value);
}

export function validateGenerateContentInput(
  body: unknown
): { data?: GenerateContentInput; errors?: string[] } {
  if (!body || typeof body !== "object") {
    return { errors: ["Request body must be a JSON object"] };
  }

  const record = body as Record<string, unknown>;
  const errors: string[] = [];

  const topic = sanitizeText(
    typeof record.topic === "string" ? record.topic : "",
    200
  );
  if (!topic) {
    errors.push("topic is required");
  } else if (topic.length < 3) {
    errors.push("topic must be at least 3 characters");
  } else if (topic.length > 200) {
    errors.push("topic must be 200 characters or fewer");
  }

  const contentType =
    typeof record.contentType === "string" ? record.contentType : "";
  if (!contentType) {
    errors.push("contentType is required");
  } else if (!isContentType(contentType)) {
    errors.push(
      `contentType must be one of: ${CONTENT_TYPES.join(", ")}`
    );
  }

  const tone = typeof record.tone === "string" ? record.tone : "";
  if (!tone) {
    errors.push("tone is required");
  } else if (!isTone(tone)) {
    errors.push(`tone must be one of: ${TONES.join(", ")}`);
  }

  const length = typeof record.length === "string" ? record.length : "";
  if (!length) {
    errors.push("length is required");
  } else if (!isLength(length)) {
    errors.push(`length must be one of: ${LENGTHS.join(", ")}`);
  }

  let targetAudience: string | undefined;
  if (record.targetAudience != null && record.targetAudience !== "") {
    if (typeof record.targetAudience !== "string") {
      errors.push("targetAudience must be a string");
    } else {
      targetAudience = sanitizeText(record.targetAudience, 120);
    }
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    data: {
      topic,
      contentType: contentType as ContentType,
      tone: tone as ContentTone,
      length: length as ContentLength,
      targetAudience: targetAudience || undefined,
    },
  };
}

export function buildContentPrompt(input: GenerateContentInput): string {
  const typeLabel = CONTENT_TYPE_LABELS[input.contentType];
  const lengthGuidance = LENGTH_GUIDANCE[input.length];
  const audience = input.targetAudience?.trim();

  const base = audience
    ? `Write a ${input.length} ${input.tone} ${typeLabel} about ${input.topic} for ${audience}.`
    : `Write a ${input.length} ${input.tone} ${typeLabel} about ${input.topic}.`;

  return `${base}

Requirements:
- Target length: ${lengthGuidance}
- Match the ${input.tone} tone consistently
- Format appropriately for a ${typeLabel}
- Return only the final content with no preamble or meta commentary`;
}

export function getContentStats(content: string) {
  return {
    wordCount: countWords(content),
    characterCount: content.length,
  };
}
