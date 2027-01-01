import { Loader2 } from "lucide-react";

import { PercentageRing } from "@/shared/components/feedback/PercentageLoader";

/**
 * In-dialog progress for an Excel upload. Shows a percentage ring when the server reports progress,
 * otherwise an indeterminate spinner.
 */
export function UploadProcessingPanel({ progress, label }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="flex flex-col items-center gap-4 py-4">
      {progress === null || progress === undefined ? (
        <Loader2 className="size-10 animate-spin text-primary" aria-hidden="true" />
      ) : (
        <PercentageRing percentage={progress} />
      )}
      <p className="text-center text-sm font-medium text-foreground">{label}</p>
    </div>
  );
}
