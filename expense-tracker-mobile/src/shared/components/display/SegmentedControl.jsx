import { cn } from "@/lib/utils";

/**
 * Generic, fully controlled segmented switch.
 *
 * - `value` + `onChange` drive the selection; the component never keeps its own state.
 * - `options`: [{ value, label, icon?, activeClassName? }]
 *   `activeClassName` lets each option set its own selected colour (e.g. Loss = red).
 * - Uses radio semantics (role="radiogroup" / role="radio") with arrow-key navigation.
 */
export function SegmentedControl({
  value,
  onChange,
  options,
  ariaLabel,
  className,
  itemClassName,
  disabled = false,
}) {
  const handleKeyDown = (event, index) => {
    if (disabled) return;
    let nextIndex = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % options.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + options.length) % options.length;
    }
    if (nextIndex === null) return;

    event.preventDefault();
    onChange?.(options[nextIndex].value);
    const items = event.currentTarget.parentElement?.querySelectorAll('[role="radio"]');
    items?.[nextIndex]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn("grid gap-1 rounded-lg bg-muted p-1 touch-manipulation", className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option, index) => {
        const active = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange?.(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 select-none rounded-md font-semibold transition-colors touch-manipulation",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
              itemClassName,
              active
                ? cn(option.activeClassName ?? "bg-primary text-primary-foreground", "shadow-sm")
                : "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {Icon ? <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedControl;
