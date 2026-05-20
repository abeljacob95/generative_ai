import { TextareaHTMLAttributes, forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

export interface TextAreaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  showCharCount?: boolean;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      showCharCount,
      id,
      value,
      maxLength,
      readOnly,
      required,
      rows = 4,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const stringValue =
      typeof value === "string" ? value : String(value ?? "");
    const charCount = stringValue.length;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            {label}
            {required && <span className="ml-0.5 text-red-500">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          value={value}
          maxLength={maxLength}
          readOnly={readOnly}
          required={required}
          rows={rows}
          aria-invalid={error ? true : undefined}
          className={cn(
            "w-full rounded-lg border px-3 py-2.5 text-sm transition-colors resize-y",
            "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500",
            readOnly
              ? "bg-slate-50 text-slate-800 border-slate-200 cursor-default dark:bg-slate-800/50 dark:text-slate-200 dark:border-slate-600"
              : "bg-card text-foreground border-border placeholder:text-slate-400 dark:placeholder:text-slate-500",
            error &&
              "border-red-400 focus:ring-red-500 focus:border-red-500",
            className
          )}
          {...props}
        />
        {(error || helperText || showCharCount) && (
          <div className="mt-1.5 flex items-center justify-between gap-2">
            {error ? (
              <p className="text-sm text-red-600">{error}</p>
            ) : helperText ? (
              <p className="text-sm text-slate-500">{helperText}</p>
            ) : (
              <span />
            )}
            {showCharCount && (
              <p className="text-xs text-slate-400 tabular-nums shrink-0">
                {charCount}
                {maxLength != null ? ` / ${maxLength}` : ""} characters
              </p>
            )}
          </div>
        )}
      </div>
    );
  }
);

TextArea.displayName = "TextArea";
