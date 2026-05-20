export type FieldValidator<T extends string> = (
  value: string,
  form?: Record<T, string>
) => string | undefined;

export function validateRequired(
  value: string,
  message = "This field is required"
): string | undefined {
  if (!value.trim()) return message;
}

export function validateMinLength(
  value: string,
  min: number,
  message?: string
): string | undefined {
  const trimmed = value.trim();
  if (trimmed && trimmed.length < min) {
    return message ?? `Must be at least ${min} characters`;
  }
}

export function validateMaxLength(
  value: string,
  max: number,
  message?: string
): string | undefined {
  if (value.length > max) {
    return message ?? `Must be ${max} characters or fewer`;
  }
}

export const contentValidators = {
  topic: (value: string) =>
    validateRequired(value, "Topic is required") ??
    validateMinLength(value, 3, "Topic must be at least 3 characters") ??
    validateMaxLength(value, 200, "Topic must be 200 characters or fewer"),
  contentType: (value: string) =>
    validateRequired(value, "Please select a content type"),
  tone: (value: string) => validateRequired(value, "Please select a tone"),
  length: (value: string) => validateRequired(value, "Please select a length"),
  targetAudience: (value: string) =>
    value.trim()
      ? validateMaxLength(value, 120, "Audience must be 120 characters or fewer")
      : undefined,
};

export const posterValidators = {
  title: (value: string) =>
    validateRequired(value, "Poster title is required") ??
    validateMinLength(value, 2, "Title must be at least 2 characters") ??
    validateMaxLength(value, 100, "Title must be 100 characters or fewer"),
  description: (value: string) =>
    validateRequired(value, "Description or theme is required") ??
    validateMinLength(
      value,
      10,
      "Description must be at least 10 characters"
    ) ??
    validateMaxLength(value, 500, "Description must be 500 characters or fewer"),
  style: (value: string) => validateRequired(value, "Please select a style"),
  colorScheme: (value: string) =>
    validateRequired(value, "Please select a color scheme"),
  size: (value: string) => validateRequired(value, "Please select a size"),
};
