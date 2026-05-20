import {
  COLOR_SCHEMES,
  POSTER_SIZES,
  POSTER_STYLES,
  type PosterColorScheme,
  type PosterSizeKey,
  type PosterStyle,
} from "@/lib/poster-placeholder";
import { sanitizeText } from "@/lib/sanitize";

export interface GeneratePosterInput {
  title: string;
  description: string;
  style: PosterStyle;
  colorScheme: PosterColorScheme;
  size: PosterSizeKey;
}

export type DalleImageSize = "1024x1024" | "1792x1024" | "1024x1792";

export const DALLE_SIZE_BY_POSTER: Record<PosterSizeKey, DalleImageSize> = {
  "instagram-post": "1024x1024",
  "instagram-story": "1024x1792",
  "facebook-post": "1792x1024",
};

export function isPosterStyle(value: string): value is PosterStyle {
  return (POSTER_STYLES as readonly string[]).includes(value);
}

export function isPosterColorScheme(
  value: string
): value is PosterColorScheme {
  return (COLOR_SCHEMES as readonly string[]).includes(value);
}

export function isPosterSize(value: string): value is PosterSizeKey {
  return (POSTER_SIZES as readonly string[]).includes(value);
}

export function validateGeneratePosterInput(
  body: unknown
): { data?: GeneratePosterInput; errors?: string[] } {
  if (!body || typeof body !== "object") {
    return { errors: ["Request body must be a JSON object"] };
  }

  const record = body as Record<string, unknown>;
  const errors: string[] = [];

  const title = sanitizeText(
    typeof record.title === "string" ? record.title : "",
    100
  );
  if (!title) errors.push("title is required");
  else if (title.length > 100) errors.push("title must be 100 characters or fewer");

  const description = sanitizeText(
    typeof record.description === "string" ? record.description : "",
    500
  );
  if (!description) errors.push("description is required");
  else if (description.length < 10) {
    errors.push("description must be at least 10 characters");
  } else if (description.length > 500) {
    errors.push("description must be 500 characters or fewer");
  }

  const style = typeof record.style === "string" ? record.style : "";
  if (!style) errors.push("style is required");
  else if (!isPosterStyle(style)) {
    errors.push(`style must be one of: ${POSTER_STYLES.join(", ")}`);
  }

  const colorScheme =
    typeof record.colorScheme === "string" ? record.colorScheme : "";
  if (!colorScheme) errors.push("colorScheme is required");
  else if (!isPosterColorScheme(colorScheme)) {
    errors.push(`colorScheme must be one of: ${COLOR_SCHEMES.join(", ")}`);
  }

  const size = typeof record.size === "string" ? record.size : "";
  if (!size) errors.push("size is required");
  else if (!isPosterSize(size)) {
    errors.push(`size must be one of: ${POSTER_SIZES.join(", ")}`);
  }

  if (errors.length > 0) return { errors };

  return {
    data: {
      title,
      description,
      style: style as PosterStyle,
      colorScheme: colorScheme as PosterColorScheme,
      size: size as PosterSizeKey,
    },
  };
}

export function buildDallePrompt(input: GeneratePosterInput): string {
  return `Create a ${input.style} poster with ${input.colorScheme} colors. Theme: ${input.description}. Poster title concept: "${input.title}". Professional marketing poster design, high quality, no text or letters in the image.`;
}
