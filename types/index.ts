export type ContentTone =
  | "professional"
  | "casual"
  | "friendly"
  | "formal"
  | "persuasive";

export type ContentType =
  | "blog-post"
  | "social-media"
  | "product-description"
  | "email";

export type ContentLength = "short" | "medium" | "long";

export interface GenerateContentRequestBody {
  topic: string;
  contentType: ContentType;
  tone: ContentTone;
  length: ContentLength;
  targetAudience?: string;
}

export interface GenerateContentSuccessResponse {
  success: true;
  content: string;
  wordCount: number;
  characterCount: number;
  recordId?: string | null;
}

export type PosterStyle =
  | "modern"
  | "vintage"
  | "minimalist"
  | "bold"
  | "elegant";

export type PosterColorScheme =
  | "vibrant"
  | "pastel"
  | "dark"
  | "monochrome";

export type PosterSizeKey =
  | "instagram-post"
  | "instagram-story"
  | "facebook-post";

export interface GeneratePosterRequestBody {
  title: string;
  description: string;
  style: PosterStyle;
  colorScheme: PosterColorScheme;
  size: PosterSizeKey;
}

export interface GeneratePosterSuccessResponse {
  success: true;
  imagePath: string;
  revisedPrompt?: string;
  recordId?: string | null;
}

export interface AddTextOverlayRequestBody {
  imagePath: string;
  text: string;
  font: string;
  fontSize: number;
  color: string;
  position: "top" | "center" | "bottom";
}

export interface AddTextOverlaySuccessResponse {
  success: true;
  imagePath: string;
}

export interface ApiErrorResponse {
  error: string;
  details?: string;
}
