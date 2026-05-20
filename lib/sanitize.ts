const HTML_TAG_PATTERN = /<[^>]*>/g;
const CONTROL_CHARS = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

/** Strip HTML tags and control characters from user text. */
export function sanitizeText(input: string, maxLength?: number): string {
  let cleaned = input
    .replace(HTML_TAG_PATTERN, "")
    .replace(CONTROL_CHARS, "")
    .replace(/\s+/g, " ")
    .trim();

  if (maxLength != null && cleaned.length > maxLength) {
    cleaned = cleaned.slice(0, maxLength);
  }

  return cleaned;
}

/** Safe filename segment for downloads and storage. */
export function sanitizeFilename(input: string, maxLength = 80): string {
  return input
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, maxLength)
    .toLowerCase() || "file";
}

/** Restrict search terms to safe characters for ILIKE queries. */
export function sanitizeSearchInput(term: string): string {
  return term.replace(/[%_\\'"<>]/g, "").trim().slice(0, 100);
}

/** Validate that a path stays within allowed public poster directory. */
export function sanitizeImagePath(path: string): string | null {
  const normalized = path.replace(/\\/g, "/").trim();
  if (!normalized.startsWith("/generated-posters/")) return null;
  if (normalized.includes("..")) return null;
  if (!/^\/generated-posters\/[\w.-]+\.(png|jpg|jpeg)$/i.test(normalized)) {
    return null;
  }
  return normalized;
}
