import { cn } from "@/lib/utils";

const RING_RADIUS = 44;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function clampPercentage(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.min(100, Math.max(0, numeric));
}

/**
 * Circular progress ring with the percentage in the centre.
 */
export function PercentageRing({ percentage = 0, className }) {
  const value = clampPercentage(percentage);
  const dashOffset = RING_CIRCUMFERENCE * (1 - value / 100);

  return (
    <div className={cn("relative h-[120px] w-[120px] sm:h-[150px] sm:w-[150px]", className)}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r={RING_RADIUS} fill="none" strokeWidth="8" className="stroke-muted" />
        <circle
          cx="50"
          cy="50"
          r={RING_RADIUS}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          className="stroke-primary transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-2xl font-bold tabular-nums text-foreground sm:text-3xl">
          {Math.round(value)}%
        </span>
      </div>
    </div>
  );
}

/**
 * Full-screen progress overlay for bulk save jobs (mirrors the web PercentageLoader).
 */
export function PercentageLoader({ percentage = 0, message, detail, className }) {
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
      <PercentageRing percentage={percentage} />
      {message ? (
        <p className="mt-5 max-w-xs text-center text-sm font-medium text-foreground">{message}</p>
      ) : null}
      {detail ? (
        <p className="mt-1 max-w-xs text-center text-xs tabular-nums text-muted-foreground">{detail}</p>
      ) : null}
    </div>
  );
}

export default PercentageLoader;
