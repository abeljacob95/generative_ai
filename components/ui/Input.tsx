import { InputHTMLAttributes, forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  showCharCount?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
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
      required,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const stringValue =
      typeof value === "string" ? value : String(value ?? "");
    const charCount = stringValue.length;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            {label}
            {required && <span className="ml-0.5 text-red-500">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          value={value}
          maxLength={maxLength}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error
              ? `${inputId}-error`
              : helperText
                ? `${inputId}-helper`
                : undefined
          }
          className={cn(
            "w-full rounded-lg border bg-card px-3 py-2.5 text-sm text-foreground",
            "placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors duration-200",
            "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500",
            error
              ? "border-red-400 focus:ring-red-500 focus:border-red-500"
              : "border-border",
            className
          )}
          {...props}
        />
        <div className="mt-1.5 flex items-center justify-between gap-2">
          {error ? (
            <p id={`${inputId}-error`} className="text-sm text-red-600">
              {error}
            </p>
          ) : helperText ? (
            <p id={`${inputId}-helper`} className="text-sm text-muted">
              {helperText}
            </p>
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
      </div>
    );
  }
);

Input.displayName = "Input";
