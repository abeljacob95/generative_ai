import sharp from "sharp";
import {
  createPosterFilename,
  resolvePublicPosterPath,
  savePosterImage,
} from "@/lib/poster-storage";
import { sanitizeImagePath, sanitizeText } from "@/lib/sanitize";

export type OverlayPosition = "top" | "center" | "bottom";

export interface TextOverlayInput {
  imagePath: string;
  text: string;
  font: string;
  fontSize: number;
  color: string;
  position: OverlayPosition;
}

const POSITIONS = ["top", "center", "bottom"] as const;

export function isOverlayPosition(value: string): value is OverlayPosition {
  return (POSITIONS as readonly string[]).includes(value);
}

export function validateTextOverlayInput(
  body: unknown
): { data?: TextOverlayInput; errors?: string[] } {
  if (!body || typeof body !== "object") {
    return { errors: ["Request body must be a JSON object"] };
  }

  const record = body as Record<string, unknown>;
  const errors: string[] = [];

  const rawPath =
    typeof record.imagePath === "string" ? record.imagePath.trim() : "";
  const imagePath = sanitizeImagePath(rawPath) ?? "";
  if (!imagePath) errors.push("imagePath is invalid or not allowed");

  const text = sanitizeText(
    typeof record.text === "string" ? record.text : "",
    200
  );
  if (!text) errors.push("text is required");

  const font =
    typeof record.font === "string" && record.font.trim()
      ? record.font.trim()
      : "Arial, sans-serif";

  const fontSize =
    typeof record.fontSize === "number"
      ? record.fontSize
      : typeof record.fontSize === "string"
        ? Number(record.fontSize)
        : NaN;
  if (!Number.isFinite(fontSize) || fontSize < 12 || fontSize > 200) {
    errors.push("fontSize must be a number between 12 and 200");
  }

  const color =
    typeof record.color === "string" && /^#[0-9A-Fa-f]{6}$/.test(record.color)
      ? record.color
      : "";
  if (!color) errors.push("color must be a valid hex color (e.g. #ffffff)");

  const position =
    typeof record.position === "string" ? record.position : "";
  if (!position) errors.push("position is required");
  else if (!isOverlayPosition(position)) {
    errors.push("position must be top, center, or bottom");
  }

  if (errors.length > 0) return { errors };

  return {
    data: {
      imagePath,
      text,
      font,
      fontSize,
      color,
      position: position as OverlayPosition,
    },
  };
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function sanitizeFontFamily(font: string): string {
  const allowed = font.replace(/[^a-zA-Z0-9,'\s-]/g, "").slice(0, 80);
  return allowed || "Arial, sans-serif";
}

function buildOverlaySvg(
  width: number,
  height: number,
  input: TextOverlayInput
): string {
  const scaledFontSize = Math.round(input.fontSize * (width / 1080));
  const padding = Math.round(width * 0.06);
  const fontFamily = sanitizeFontFamily(input.font);
  const lines = input.text
    .split(/\n/)
    .flatMap((line) => {
      if (line.length <= 40) return [line];
      const chunks: string[] = [];
      let remaining = line;
      while (remaining.length > 40) {
        chunks.push(remaining.slice(0, 40));
        remaining = remaining.slice(40);
      }
      if (remaining) chunks.push(remaining);
      return chunks;
    })
    .slice(0, 6);

  const lineHeight = scaledFontSize * 1.2;
  const blockHeight = lines.length * lineHeight;

  let startY: number;
  if (input.position === "top") {
    startY = padding + scaledFontSize;
  } else if (input.position === "bottom") {
    startY = height - padding - blockHeight + scaledFontSize;
  } else {
    startY = (height - blockHeight) / 2 + scaledFontSize;
  }

  const textElements = lines
    .map((line, index) => {
      const y = startY + index * lineHeight;
      return `<text x="50%" y="${y}" text-anchor="middle" font-family="${escapeXml(fontFamily)}" font-size="${scaledFontSize}" font-weight="bold" fill="${escapeXml(input.color)}">${escapeXml(line)}</text>`;
    })
    .join("");

  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#000000" flood-opacity="0.45"/>
      </filter>
    </defs>
    <g filter="url(#shadow)">
      ${textElements}
    </g>
  </svg>`;
}

export async function applyTextOverlay(
  input: TextOverlayInput
): Promise<string> {
  const absolutePath = resolvePublicPosterPath(input.imagePath);
  const image = sharp(absolutePath);
  const metadata = await image.metadata();

  if (!metadata.width || !metadata.height) {
    throw new Error("Could not read image dimensions");
  }

  const svg = buildOverlaySvg(metadata.width, metadata.height, input);
  const outputBuffer = await image
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .png()
    .toBuffer();

  const filename = createPosterFilename("png");
  return savePosterImage(outputBuffer, filename);
}
