import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

const TONE_STYLES = {
  error: "border-destructive/40 bg-destructive/5 text-destructive",
  success: "border-teal-500/40 bg-teal-500/5 text-teal-700 dark:text-teal-300",
  loading: "border-border bg-muted/40 text-muted-foreground",
  warning: "border-amber-500/40 bg-amber-500/5 text-amber-700 dark:text-amber-300",
};

const TONE_ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  loading: Loader2,
  warning: AlertCircle,
};

export function UploadStatusMessage({ tone = "error", message }) {
  if (!message) return null;
  const Icon = TONE_ICONS[tone] ?? AlertCircle;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-md border px-3 py-2.5 text-sm",
        TONE_STYLES[tone] ?? TONE_STYLES.error,
      )}
    >
      <Icon
        className={cn("mt-0.5 h-4 w-4 shrink-0", tone === "loading" && "animate-spin")}
        aria-hidden="true"
      />
      <span className="min-w-0 break-words">{message}</span>
    </div>
  );
}
