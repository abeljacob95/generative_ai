"use client";

import { FormEvent, useCallback, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { ExamplePromptChips } from "@/components/ExamplePromptChips";
import { GeneratorPageHeader } from "@/components/GeneratorPageHeader";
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
import { ContentOutputSkeleton } from "@/components/ui/Skeleton";
import { TextArea } from "@/components/ui/TextArea";
import { HelpTooltip } from "@/components/ui/Tooltip";
import { useFormValidation } from "@/hooks/useFormValidation";
import {
  CONTENT_AUDIENCE_EXAMPLES,
  CONTENT_TOPIC_EXAMPLES,
} from "@/lib/example-prompts";
import { contentValidators } from "@/lib/form-validation";
import { toast } from "@/lib/toast";
import { cn, countWords } from "@/lib/utils";
import { parseClientApiError } from "@/lib/error-handler";

import type { GenerateContentSuccessResponse } from "@/types";

const CONTENT_TYPE_OPTIONS = [
  { value: "blog-post", label: "Blog Post" },
  { value: "social-media", label: "Social Media" },
  { value: "product-description", label: "Product Description" },
  { value: "email", label: "Email" },
];

const TONE_OPTIONS = [
  { value: "professional", label: "Professional" },
  { value: "casual", label: "Casual" },
  { value: "friendly", label: "Friendly" },
  { value: "formal", label: "Formal" },
  { value: "persuasive", label: "Persuasive" },
];

const LENGTH_OPTIONS = [
  { value: "short", label: "Short" },
  { value: "medium", label: "Medium" },
  { value: "long", label: "Long" },
];

interface FormState {
  topic: string;
  contentType: string;
  tone: string;
  length: string;
  targetAudience: string;
}

type FormField = keyof FormState;

const initialForm: FormState = {
  topic: "",
  contentType: "",
  tone: "",
  length: "",
  targetAudience: "",
};

export default function ContentGeneratorPage() {
  const validators = useMemo(() => contentValidators, []);
  const {
    validateField,
    touchField,
    validateAll,
    clearFieldError,
    getVisibleError,
  } = useFormValidation<FormField>(validators);

  const [form, setForm] = useState<FormState>(initialForm);
  const [generatedContent, setGeneratedContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const wordCount = countWords(generatedContent);
  const charCount = generatedContent.length;

  const updateField = useCallback(
    (key: FormField, value: string) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      clearFieldError(key);
      validateField(key, value);
      setApiError(null);
    },
    [clearFieldError, validateField]
  );

  const runGeneration = useCallback(
    async (data: FormState) => {
      setIsLoading(true);
      setApiError(null);

      try {
        const response = await fetch("/api/generate-content", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: data.topic.trim(),
            contentType: data.contentType,
            tone: data.tone,
            length: data.length,
            ...(data.targetAudience.trim()
              ? { targetAudience: data.targetAudience.trim() }
              : {}),
          }),
        });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(await parseClientApiError(response));
      }

      const result = payload as GenerateContentSuccessResponse;
        setGeneratedContent(result.content);
        setHasGenerated(true);
        toast.success("Content generated successfully");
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
      }
    },
    []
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

  const handleCopy = async () => {
    if (!generatedContent) return;
    try {
      await navigator.clipboard.writeText(generatedContent);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleDownload = () => {
    if (!generatedContent) return;
    const blob = new Blob([generatedContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `content-${form.topic.trim().slice(0, 40).replace(/\s+/g, "-") || "output"}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Download started");
  };

  return (
    <AppShell className="bg-background">
      <div className="page-container">
        <GeneratorPageHeader
          title="Content Generator"
          description="Configure your settings and generate copy powered by Claude."
          historyHref="/content-generator/history"
        />

        {apiError && !isLoading && (
          <div
            role="alert"
            className="mb-6 animate-fade-in rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
          >
            <p className="font-medium">Generation failed</p>
            <p className="mt-1">{apiError}</p>
          </div>
        )}

        <div
          className={cn(
            "grid gap-6 lg:gap-8",
            hasGenerated ? "lg:grid-cols-2" : "lg:grid-cols-1 lg:max-w-2xl"
          )}
        >
          <Card className="animate-slide-up">
            <CardHeader>
              <CardTitle>Content settings</CardTitle>
              <CardDescription>
                Fill in the details below to shape your generated content.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-5">
                <div>
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                      Topic <span className="text-red-500">*</span>
                    </span>
                    <HelpTooltip content="Describe what you want written. Be specific — include product name, angle, or key points." />
                  </div>
                  <Input
                    placeholder="e.g. Benefits of remote work for startups"
                    value={form.topic}
                    onChange={(e) => updateField("topic", e.target.value)}
                    onBlur={() => {
                      touchField("topic");
                      validateField("topic", form.topic);
                    }}
                    error={getVisibleError("topic")}
                    showCharCount
                    maxLength={200}
                    required
                  />
                  <ExamplePromptChips
                    examples={CONTENT_TOPIC_EXAMPLES}
                    onSelect={(v) => updateField("topic", v)}
                    className="mt-2"
                  />
                </div>

                <Select
                  label="Content Type"
                  placeholder="Select content type"
                  options={CONTENT_TYPE_OPTIONS}
                  value={form.contentType}
                  onChange={(e) => updateField("contentType", e.target.value)}
                  onBlur={() => touchField("contentType")}
                  error={getVisibleError("contentType")}
                  required
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <Select
                    label="Tone"
                    placeholder="Select tone"
                    options={TONE_OPTIONS}
                    value={form.tone}
                    onChange={(e) => updateField("tone", e.target.value)}
                    onBlur={() => touchField("tone")}
                    error={getVisibleError("tone")}
                    required
                  />

                  <Select
                    label="Length"
                    placeholder="Select length"
                    options={LENGTH_OPTIONS}
                    value={form.length}
                    onChange={(e) => updateField("length", e.target.value)}
                    onBlur={() => touchField("length")}
                    error={getVisibleError("length")}
                    required
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                      Target Audience
                    </span>
                    <HelpTooltip content="Optional. Helps the AI tailor vocabulary and examples to your readers." />
                  </div>
                  <Input
                    placeholder="e.g. Small business owners, Gen Z consumers"
                    value={form.targetAudience}
                    onChange={(e) =>
                      updateField("targetAudience", e.target.value)
                    }
                    onBlur={() => touchField("targetAudience")}
                    error={getVisibleError("targetAudience")}
                    helperText="Optional — helps tailor messaging"
                    showCharCount
                    maxLength={120}
                  />
                  <ExamplePromptChips
                    examples={CONTENT_AUDIENCE_EXAMPLES}
                    onSelect={(v) => updateField("targetAudience", v)}
                    className="mt-2"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-3 border-t border-border pt-4">
                <ProgressBar
                  active={isLoading}
                  label="Generating with Claude…"
                />
                <Button
                  type="submit"
                  loading={isLoading}
                  className="w-full sm:w-auto"
                >
                  {isLoading ? "Generating…" : "Generate Content"}
                </Button>
              </CardFooter>
            </form>
          </Card>

          {(hasGenerated || isLoading) && (
            <Card className={cn("animate-slide-up", isLoading && "opacity-95")}>
              <CardHeader>
                <CardTitle>Generated content</CardTitle>
                <CardDescription>
                  {isLoading
                    ? "Creating your content with Claude…"
                    : apiError
                      ? "Fix the issue above and try again."
                      : "Review, copy, or download your result below."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <ContentOutputSkeleton />
                ) : apiError ? (
                  <div className="flex min-h-[200px] items-center justify-center rounded-lg border border-dashed border-red-200 bg-red-50/50 px-6 py-12 text-center text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
                    No content to display. Check the error and try again.
                  </div>
                ) : (
                  <>
                    <TextArea
                      label="Output"
                      value={generatedContent}
                      readOnly
                      rows={14}
                      className="min-h-[280px] text-sm leading-relaxed"
                    />
                    <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted">
                      <span>
                        <strong className="font-medium text-foreground">
                          {wordCount}
                        </strong>{" "}
                        words
                      </span>
                      <span>
                        <strong className="font-medium text-foreground">
                          {charCount}
                        </strong>{" "}
                        characters
                      </span>
                    </div>
                  </>
                )}
              </CardContent>
              {!isLoading && !apiError && hasGenerated && generatedContent && (
                <CardFooter className="flex-col gap-3 border-t border-border sm:flex-row">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCopy}
                    className="w-full sm:w-auto"
                  >
                    Copy to clipboard
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleRegenerate}
                    className="w-full sm:w-auto"
                  >
                    Regenerate
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleDownload}
                    className="w-full sm:w-auto"
                  >
                    Download as TXT
                  </Button>
                </CardFooter>
              )}
              {!isLoading && apiError && (
                <CardFooter className="border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleRegenerate}
                    className="w-full sm:w-auto"
                  >
                    Try again
                  </Button>
                </CardFooter>
              )}
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
