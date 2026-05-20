import { mkdir, writeFile } from "fs/promises";
import path from "path";

export const GENERATED_POSTERS_DIR = "generated-posters";
export const GENERATED_POSTERS_PUBLIC_PREFIX = `/${GENERATED_POSTERS_DIR}`;

export async function ensurePostersDirectory(): Promise<string> {
  const dir = path.join(process.cwd(), "public", GENERATED_POSTERS_DIR);
  await mkdir(dir, { recursive: true });
  return dir;
}

export function createPosterFilename(extension = "png"): string {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${id}.${extension}`;
}

export async function savePosterImage(
  buffer: Buffer,
  filename: string
): Promise<string> {
  const dir = await ensurePostersDirectory();
  const filePath = path.join(dir, filename);
  await writeFile(filePath, buffer);
  return `${GENERATED_POSTERS_PUBLIC_PREFIX}/${filename}`;
}

export function resolvePublicPosterPath(imagePath: string): string {
  const normalized = imagePath.replace(/\\/g, "/");

  if (
    !normalized.startsWith(`${GENERATED_POSTERS_PUBLIC_PREFIX}/`) ||
    normalized.includes("..")
  ) {
    throw new Error("Invalid image path");
  }

  const relative = normalized.slice(GENERATED_POSTERS_PUBLIC_PREFIX.length + 1);
  const absoluteDir = path.join(
    process.cwd(),
    "public",
    GENERATED_POSTERS_DIR
  );
  const absolutePath = path.join(absoluteDir, relative);

  if (!absolutePath.startsWith(absoluteDir)) {
    throw new Error("Invalid image path");
  }

  return absolutePath;
}
