"use client";

import dynamic from "next/dynamic";
import { FormEvent, useCallback, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { ExamplePromptChips } from "@/components/ExamplePromptChips";
import { GeneratorPageHeader } from "@/components/GeneratorPageHeader";
import { ImagePreview } from "@/components/ImagePreview";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Select } from "@/components/ui/Select";
import { TextArea } from "@/components/ui/TextArea";
import { HelpTooltip } from "@/components/ui/Tooltip";
import { useFormValidation } from "@/hooks/useFormValidation";
import {
  POSTER_DESCRIPTION_EXAMPLES,
  POSTER_TITLE_EXAMPLES,
} from "@/lib/example-prompts";
import { posterValidators } from "@/lib/form-validation";
import { parseClientApiError } from "@/lib/error-handler";
import { downloadPosterImage } from "@/lib/poster-client";
import {
  POSTER_DIMENSIONS,
  type PosterSizeKey,
  type TextOverlayConfig,
} from "@/lib/poster-placeholder";
import { toast } from "@/lib/toast";
import type {
  AddTextOverlaySuccessResponse,
  GeneratePosterSuccessResponse,
} from "@/types";

const TextOverlayModal = dynamic(
  () =>
    import("@/components/TextOverlayModal").then((m) => ({
      default: m.TextOverlayModal,
    })),
  { ssr: false }
);

const STYLE_OPTIONS = [
  { value: "modern", label: "Modern" },
  { value: "vintage", label: "Vintage" },
  { value: "minimalist", label: "Minimalist" },
  { value: "bold", label: "Bold" },
  { value: "elegant", label: "Elegant" },
];

const COLOR_SCHEME_OPTIONS = [
  { value: "vibrant", label: "Vibrant" },
  { value: "pastel", label: "Pastel" },
  { value: "dark", label: "Dark" },
  { value: "monochrome", label: "Monochrome" },
];

const SIZE_OPTIONS = [
  { value: "instagram-post", label: "Instagram Post (1080×1080)" },
  { value: "instagram-story", label: "Instagram Story (1080×1920)" },
  { value: "facebook-post", label: "Facebook Post (1200×630)" },
];

interface FormState {
  title: string;
  description: string;
  style: string;
  colorScheme: string;
  size: string;
  mainTextOverlay: string;
}

type FormField = keyof FormState;

const initialForm: FormState = {
  title: "",
  description: "",
  style: "",
  colorScheme: "",
  size: "instagram-post",
  mainTextOverlay: "",
};

function buildPosterPayload(form: FormState) {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    style: form.style,
    colorScheme: form.colorScheme,
    size: form.size,
  };
}

async function parseApiError(response: Response): Promise<string> {
  return parseClientApiError(response);
}

type ValidatedField = Exclude<FormField, "mainTextOverlay">;

export default function PosterGeneratorPage() {
  const validators = useMemo(() => posterValidators, []);
  const {
    validateField,
    touchField,
    validateAll,
    clearFieldError,
    getVisibleError,
  } = useFormValidation<ValidatedField>(validators);

  const [form, setForm] = useState<FormState>(initialForm);
  const [posterImage, setPosterImage] = useState<string | null>(null);
  const [posterImagePath, setPosterImagePath] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOverlayLoading, setIsOverlayLoading] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [overlayModalOpen, setOverlayModalOpen] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [appliedOverlay, setAppliedOverlay] = useState<TextOverlayConfig | null>(
    null
  );

  const dimensions = form.size
    ? POSTER_DIMENSIONS[form.size as PosterSizeKey]
    : POSTER_DIMENSIONS["instagram-post"];
  const aspectRatio = dimensions.width / dimensions.height;

  const updateField = useCallback(
    (key: FormField, value: string) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      if (key !== "mainTextOverlay") {
        clearFieldError(key);
        validateField(key, value);
      }
      setApiError(null);
    },
    [clearFieldError, validateField]
  );

  const applyOverlayToImage = useCallback(
    async (imagePath: string, config: TextOverlayConfig) => {
      const response = await fetch("/api/add-text-overlay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imagePath,
          text: config.text,
          font: config.font,
          fontSize: config.fontSize,
          color: config.color,
          position: config.position,
        }),
      });

      if (!response.ok) {
        throw new Error(await parseApiError(response));
      }

      const result: AddTextOverlaySuccessResponse = await response.json();
      setPosterImagePath(result.imagePath);
      setPosterImage(`${result.imagePath}?t=${Date.now()}`);
      return result.imagePath;
    },
    []
  );

  const runGeneration = useCallback(
    async (data: FormState) => {
      setIsLoading(true);
      setApiError(null);

      try {
        const response = await fetch("/api/generate-poster", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildPosterPayload(data)),
        });

        if (!response.ok) {
          throw new Error(await parseApiError(response));
        }

        const result: GeneratePosterSuccessResponse = await response.json();
        let currentPath = result.imagePath;

        setPosterImagePath(currentPath);
        setPosterImage(`${currentPath}?t=${Date.now()}`);
        setHasGenerated(true);
        setAppliedOverlay(null);

        const overlayText = data.mainTextOverlay.trim();
        if (overlayText) {
          setIsOverlayLoading(true);
          const defaultOverlay: TextOverlayConfig = {
            text: overlayText,
            font: "Impact, sans-serif",
            fontSize: 56,
            color: "#ffffff",
            position: "center",
          };
          currentPath = await applyOverlayToImage(currentPath, defaultOverlay);
          setAppliedOverlay(defaultOverlay);
        }

        toast.success("Poster generated successfully");
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.";
        setApiError(message);
        setHasGenerated(true);
        toast.error(message);
      } finally {
        setIsLoading(false);
        setIsOverlayLoading(false);
      }
    },
    [applyOverlayToImage]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateAll(form)) {
      toast.error("Please fix the form errors before generating");
      return;
    }
    await runGeneration(form);
  };

  const handleRegenerate = async () => {
    if (!validateAll(form)) return;
    await runGeneration(form);
  };

  const handleApplyOverlay = async (config: TextOverlayConfig) => {
    if (!posterImagePath) {
      toast.error("Generate a poster before adding a text overlay");
      return;
    }

    if (!validateAll(form)) return;

    setIsOverlayLoading(true);
    setApiError(null);

    try {
      await applyOverlayToImage(posterImagePath, config);
      setAppliedOverlay(config);
      toast.success("Text overlay applied");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to apply text overlay";
      setApiError(message);
      toast.error(message);
    } finally {
      setIsOverlayLoading(false);
    }
  };

  const handleDownload = async (format: "png" | "jpeg") => {
    if (!posterImagePath) return;
    try {
      await downloadPosterImage(
        posterImagePath,
        `${baseFilename}.${format === "png" ? "png" : "jpg"}`,
        format
      );
      toast.success(`Downloaded as ${format.toUpperCase()}`);
    } catch {
      toast.error("Failed to download image");
    }
  };

  const baseFilename =
    form.title.trim().slice(0, 40).replace(/\s+/g, "-") || "poster";
  const previewLoading = isLoading || isOverlayLoading;

  return (
    <AppShell className="bg-background">
      <div className="page-container max-w-7xl">
        <GeneratorPageHeader
          title="Poster Generator"
          description="Create posters with DALL·E 3 and add custom text overlays with Sharp."
          historyHref="/poster-generator/history"
        />

        {apiError && !previewLoading && (
          <div
            role="alert"
            className="mb-6 animate-fade-in rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
          >
            <p className="font-medium">Something went wrong</p>
            <p className="mt-1">{apiError}</p>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <Card className="animate-slide-up">
            <CardHeader>
              <CardTitle>Poster settings</CardTitle>
              <CardDescription>
                Configure your poster layout and visual style.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-5">
                <div>
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                      Poster Title <span className="text-red-500">*</span>
                    </span>
                    <HelpTooltip content="Short headline used in the prompt and as the download filename." />
                  </div>
                  <Input
                    placeholder="e.g. Summer Sale 2026"
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    onBlur={() => touchField("title")}
                    error={getVisibleError("title")}
                    showCharCount
                    maxLength={100}
                    required
                  />
                  <ExamplePromptChips
                    examples={POSTER_TITLE_EXAMPLES}
                    onSelect={(v) => updateField("title", v)}
                    className="mt-2"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                      Description / Theme <span className="text-red-500">*</span>
                    </span>
                    <HelpTooltip content="Describe imagery, mood, colors, and composition. More detail yields better DALL·E results." />
                  </div>
                  <TextArea
                    placeholder="Describe the mood, imagery, and message for your poster…"
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    onBlur={() => touchField("description")}
                    error={getVisibleError("description")}
                    rows={4}
                    showCharCount
                    maxLength={500}
                    required
                  />
                  <ExamplePromptChips
                    examples={POSTER_DESCRIPTION_EXAMPLES}
                    onSelect={(v) => updateField("description", v)}
                    className="mt-2"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Select
                    label="Style"
                    placeholder="Select style"
                    options={STYLE_OPTIONS}
                    value={form.style}
                    onChange={(e) => updateField("style", e.target.value)}
                    onBlur={() => touchField("style")}
                    error={getVisibleError("style")}
                    required
                  />

                  <Select
                    label="Color Scheme"
                    placeholder="Select colors"
                    options={COLOR_SCHEME_OPTIONS}
                    value={form.colorScheme}
                    onChange={(e) =>
                      updateField("colorScheme", e.target.value)
                    }
                    onBlur={() => touchField("colorScheme")}
                    error={getVisibleError("colorScheme")}
                    required
                  />
                </div>

                <Select
                  label="Size"
                  options={SIZE_OPTIONS}
                  value={form.size}
                  onChange={(e) => updateField("size", e.target.value)}
                  error={getVisibleError("size")}
                  required
                />

                <Input
                  label="Main Text Overlay"
                  placeholder="e.g. 50% OFF — Limited Time"
                  value={form.mainTextOverlay}
                  onChange={(e) =>
                    updateField("mainTextOverlay", e.target.value)
                  }
                  helperText="Optional — applied automatically after generation"
                  showCharCount
                  maxLength={80}
                />
              </CardContent>
              <CardFooter className="flex-col gap-3 border-t border-border pt-4">
                <ProgressBar
                  active={isLoading}
                  label="Generating with DALL·E 3…"
                />
                <Button
                  type="submit"
                  loading={isLoading}
                  disabled={isOverlayLoading}
                  className="w-full sm:w-auto"
                >
                  {isLoading ? "Generating…" : "Generate Poster"}
                </Button>
              </CardFooter>
            </form>
          </Card>

          <Card className="animate-slide-up">
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>
                {hasGenerated && posterImage
                  ? `${dimensions.label} — DALL·E 3`
                  : hasGenerated && apiError
                    ? "Generation failed — adjust settings and try again"
                    : "Your poster preview will appear here"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ImagePreview
                src={posterImage}
                alt={form.title || "Generated poster"}
                aspectRatio={aspectRatio}
                isLoading={previewLoading}
                emptyMessage="Generate a poster to see the preview"
              />

              {hasGenerated && !previewLoading && posterImage && (
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap animate-fade-in">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={() => handleDownload("png")}
                  >
                    Download PNG
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={() => handleDownload("jpeg")}
                  >
                    Download JPG
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full sm:w-auto"
                    onClick={handleRegenerate}
                    loading={isLoading}
                  >
                    Regenerate
                  </Button>
                  <Button
                    type="button"
                    className="w-full sm:w-auto"
                    onClick={() => setOverlayModalOpen(true)}
                    disabled={!posterImagePath}
                  >
                    Add Text Overlay
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {overlayModalOpen && (
        <TextOverlayModal
          isOpen={overlayModalOpen}
          onClose={() => setOverlayModalOpen(false)}
          initial={{
            text: appliedOverlay?.text ?? form.mainTextOverlay,
            font: appliedOverlay?.font,
            fontSize: appliedOverlay?.fontSize,
            color: appliedOverlay?.color,
            position: appliedOverlay?.position,
          }}
          onApply={handleApplyOverlay}
        />
      )}
    </AppShell>
  );
}
