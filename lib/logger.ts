type LogLevel = "debug" | "info" | "warn" | "error";

interface LogPayload {
  level: LogLevel;
  message: string;
  context?: string;
  timestamp: string;
  data?: Record<string, unknown>;
}

const isDev = process.env.NODE_ENV === "development";

function formatPayload(payload: LogPayload): string {
  return JSON.stringify(payload);
}

function log(
  level: LogLevel,
  message: string,
  context?: string,
  data?: Record<string, unknown>
): void {
  const payload: LogPayload = {
    level,
    message,
    context,
    timestamp: new Date().toISOString(),
    ...(data && Object.keys(data).length > 0 ? { data } : {}),
  };

  if (isDev) {
    const prefix = context ? `[${context}]` : "";
    const consoleFn =
      level === "error"
        ? console.error
        : level === "warn"
          ? console.warn
          : level === "debug"
            ? console.debug
            : console.log;
    consoleFn(prefix, message, data ?? "");
    return;
  }

  if (level === "error" || level === "warn") {
    console.error(formatPayload(payload));
  } else if (level === "info") {
    console.log(formatPayload(payload));
  }
}

export const logger = {
  debug: (message: string, context?: string, data?: Record<string, unknown>) =>
    log("debug", message, context, data),
  info: (message: string, context?: string, data?: Record<string, unknown>) =>
    log("info", message, context, data),
  warn: (message: string, context?: string, data?: Record<string, unknown>) =>
    log("warn", message, context, data),
  error: (message: string, context?: string, data?: Record<string, unknown>) =>
    log("error", message, context, data),
};
