"use client";

import { useCallback, useState } from "react";

export function useFormValidation<T extends string>(
  validators: Record<T, (value: string) => string | undefined>
) {
  const [errors, setErrors] = useState<Partial<Record<T, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<T, boolean>>>({});

  const validateField = useCallback(
    (field: T, value: string) => {
      const error = validators[field](value);
      setErrors((prev) => ({ ...prev, [field]: error }));
      return error;
    },
    [validators]
  );

  const touchField = useCallback((field: T) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  const validateAll = useCallback(
    (form: Record<T, string>) => {
      const next: Partial<Record<T, string>> = {};
      let valid = true;
      (Object.keys(validators) as T[]).forEach((key) => {
        const error = validators[key](form[key] ?? "");
        if (error) {
          next[key] = error;
          valid = false;
        }
      });
      setErrors(next);
      setTouched(
        Object.fromEntries(
          (Object.keys(validators) as T[]).map((k) => [k, true])
        ) as Partial<Record<T, boolean>>
      );
      return valid;
    },
    [validators]
  );

  const clearFieldError = useCallback((field: T) => {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }, []);

  const getVisibleError = useCallback(
    (field: T) => (touched[field] ? errors[field] : undefined),
    [errors, touched]
  );

  return {
    errors,
    touched,
    validateField,
    touchField,
    validateAll,
    clearFieldError,
    getVisibleError,
    setErrors,
  };
}
