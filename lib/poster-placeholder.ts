export const POSTER_STYLES = [
  "modern",
  "vintage",
  "minimalist",
  "bold",
  "elegant",
] as const;

export const COLOR_SCHEMES = [
  "vibrant",
  "pastel",
  "dark",
  "monochrome",
] as const;

export const POSTER_SIZES = [
  "instagram-post",
  "instagram-story",
  "facebook-post",
] as const;

export type PosterStyle = (typeof POSTER_STYLES)[number];
export type PosterColorScheme = (typeof COLOR_SCHEMES)[number];
export type PosterSizeKey = (typeof POSTER_SIZES)[number];

export interface PosterDimensions {
  width: number;
  height: number;
  label: string;
}

export const POSTER_DIMENSIONS: Record<PosterSizeKey, PosterDimensions> = {
  "instagram-post": {
    width: 1080,
    height: 1080,
    label: "Instagram Post (1080×1080)",
  },
  "instagram-story": {
    width: 1080,
    height: 1920,
    label: "Instagram Story (1080×1920)",
  },
  "facebook-post": {
    width: 1200,
    height: 630,
    label: "Facebook Post (1200×630)",
  },
};

export interface PosterFormInput {
  title: string;
  description: string;
  style: PosterStyle;
  colorScheme: PosterColorScheme;
  size: PosterSizeKey;
  mainTextOverlay?: string;
}

export interface TextOverlayConfig {
  text: string;
  font: string;
  fontSize: number;
  color: string;
  position: "top" | "center" | "bottom";
}

const SCHEME_COLORS: Record<PosterColorScheme, [string, string, string]> = {
  vibrant: ["#4f46e5", "#db2777", "#f59e0b"],
  pastel: ["#fbcfe8", "#bfdbfe", "#bbf7d0"],
  dark: ["#0f172a", "#1e293b", "#334155"],
  monochrome: ["#171717", "#404040", "#737373"],
};

function getGradient(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  style: PosterStyle,
  scheme: PosterColorScheme
): CanvasGradient {
  const [c1, c2, c3] = SCHEME_COLORS[scheme];
  const gradient =
    style === "vintage"
      ? ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.8)
      : ctx.createLinearGradient(0, 0, w, h);

  if (style === "minimalist") {
    gradient.addColorStop(0, c1);
    gradient.addColorStop(1, "#f8fafc");
  } else if (style === "bold") {
    gradient.addColorStop(0, c2);
    gradient.addColorStop(0.5, c1);
    gradient.addColorStop(1, c3);
  } else {
    gradient.addColorStop(0, c1);
    gradient.addColorStop(0.5, c2);
    gradient.addColorStop(1, c3);
  }

  return gradient;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function generatePlaceholderPoster(
  input: PosterFormInput,
  overlay?: TextOverlayConfig
): string {
  const { width, height } = POSTER_DIMENSIONS[input.size];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = getGradient(ctx, width, height, input.style, input.colorScheme);
  ctx.fillRect(0, 0, width, height);

  if (input.style === "vintage") {
    ctx.fillStyle = "rgba(0,0,0,0.15)";
    ctx.fillRect(0, 0, width, height);
  }

  if (input.style === "elegant") {
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = Math.max(2, width * 0.004);
    const pad = width * 0.06;
    ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
  }

  const textColor =
    input.colorScheme === "pastel" ? "#1e293b" : "#ffffff";
  const padding = width * 0.08;
  const maxTextWidth = width - padding * 2;

  ctx.fillStyle = textColor;
  ctx.textAlign = "center";

  const titleSize = Math.round(width * 0.07);
  ctx.font = `bold ${titleSize}px Georgia, serif`;
  const titleLines = wrapText(ctx, input.title.trim(), maxTextWidth);
  let y = height * 0.22;
  for (const line of titleLines) {
    ctx.fillText(line, width / 2, y);
    y += titleSize * 1.2;
  }

  const descSize = Math.round(width * 0.032);
  ctx.font = `${descSize}px system-ui, sans-serif`;
  ctx.globalAlpha = 0.9;
  const descLines = wrapText(
    ctx,
    input.description.trim().slice(0, 200),
    maxTextWidth
  );
  y += descSize * 0.5;
  for (const line of descLines.slice(0, 4)) {
    ctx.fillText(line, width / 2, y);
    y += descSize * 1.35;
  }
  ctx.globalAlpha = 1;

  const badge = `${input.style} · ${input.colorScheme}`;
  ctx.font = `${Math.round(width * 0.022)}px system-ui, sans-serif`;
  ctx.globalAlpha = 0.75;
  ctx.fillText(badge, width / 2, height - padding);
  ctx.globalAlpha = 1;

  const overlayText =
    overlay?.text.trim() ||
    input.mainTextOverlay?.trim() ||
    "";

  if (overlayText) {
    const fontSize = overlay?.fontSize ?? Math.round(width * 0.055);
    const fontFamily = overlay?.font ?? "Impact, sans-serif";
    const color = overlay?.color ?? textColor;
    const position = overlay?.position ?? "center";

    ctx.font = `bold ${fontSize}px ${fontFamily}`;
    ctx.fillStyle = color;
    ctx.shadowColor = "rgba(0,0,0,0.4)";
    ctx.shadowBlur = 8;

    let overlayY: number;
    if (position === "top") {
      overlayY = padding + fontSize;
    } else if (position === "bottom") {
      overlayY = height - padding;
    } else {
      overlayY = height / 2;
    }

    const overlayLines = wrapText(ctx, overlayText, maxTextWidth);
    if (position === "bottom") {
      overlayY -= overlayLines.length * fontSize * 1.1;
    } else if (position === "center") {
      overlayY -= (overlayLines.length * fontSize * 1.1) / 2;
    }

    for (const line of overlayLines) {
      ctx.fillText(line, width / 2, overlayY);
      overlayY += fontSize * 1.1;
    }

    ctx.shadowBlur = 0;
  }

  ctx.font = `${Math.round(width * 0.018)}px system-ui, sans-serif`;
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillText("Placeholder — API coming soon", width / 2, height * 0.04);

  return canvas.toDataURL("image/png");
}

export async function downloadDataUrl(
  dataUrl: string,
  filename: string,
  format: "png" | "jpeg" = "png"
): Promise<void> {
  if (format === "png") {
    const anchor = document.createElement("a");
    anchor.href = dataUrl;
    anchor.download = filename;
    anchor.click();
    return;
  }

  const img = new Image();
  img.src = dataUrl;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
  });

  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);
  const jpegUrl = canvas.toDataURL("image/jpeg", 0.92);
  const anchor = document.createElement("a");
  anchor.href = jpegUrl;
  anchor.download = filename.replace(/\.png$/i, ".jpg");
  anchor.click();
}
