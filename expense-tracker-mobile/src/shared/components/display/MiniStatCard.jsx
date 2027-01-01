import React from "react";
import { cn } from "@/lib/utils";
import { AppIcon } from "./AppIcon";
import { usePresentation } from "@/shared/hooks/settings/usePresentation";

export function MiniStatCard({
  icon,
  iconColor = "primary",
  title,
  value,
  rawAmount,
  subtitle,
  className,
  onClick,
}) {
  const { format, formatCompact, animation, hoverClass } = usePresentation();
  const displayValue =
    rawAmount !== undefined
      ? Math.abs(rawAmount) >= 1_00_000
        ? formatCompact(rawAmount)
        : format(rawAmount)
      : value;

  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-2.5 rounded-xl border border-border bg-card p-2.5 sm:gap-3 sm:p-3 md:p-4",
        animation.enabled && "transition-all duration-200",
        onClick && animation.enabled && hoverClass("hover:-translate-y-0.5 hover:shadow-md"),
        onClick && "cursor-pointer",
        className,
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === "Enter" && onClick() : undefined}
    >
      <div
        className={cn(
          "flex items-center justify-center w-9 h-9 rounded-lg shrink-0 md:w-10 md:h-10",
          `bg-${iconColor === "primary" ? "primary" : iconColor}/10`,
        )}
      >
        <AppIcon icon={icon} color={iconColor} size="md" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs text-muted-foreground" title={title}>{title}</p>
        <p className="truncate text-sm font-bold leading-tight sm:text-base md:text-lg" title={String(displayValue)}>
          {displayValue}
        </p>
        {subtitle && (
          <p className="truncate text-[0.6875rem] text-muted-foreground">{subtitle}</p>
        )}
      </div>
    </div>
  );
}

export default MiniStatCard;
