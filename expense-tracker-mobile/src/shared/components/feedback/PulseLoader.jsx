import { cn } from "@/lib/utils";

const DOT_DELAYS_MS = [0, 200, 400];

/**
 * Full-screen bouncing-dot loader (mirrors the web PulseLoader).
 */
export function PulseLoader({ message, className }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background/90 px-6 backdrop-blur-sm",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        {DOT_DELAYS_MS.map((delay) => (
          <span
            key={delay}
            className="h-4 w-4 animate-bounce rounded-full bg-primary shadow-sm"
            style={{ animationDelay: `${delay}ms`, animationDuration: "1s" }}
          />
        ))}
      </div>
      {message ? (
        <p className="mt-6 max-w-xs animate-pulse select-none text-center text-sm font-medium text-foreground">
          {message}
        </p>
      ) : null}
    </div>
  );
}

export default PulseLoader;
