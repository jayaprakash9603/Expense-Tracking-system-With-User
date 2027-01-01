import React from "react";
import { cn } from "@/lib/utils";

export function ChartSkeleton({ height, className }) {
  return (
    <div
      className={cn("w-full rounded-lg bg-muted skeleton-shimmer", className)}
      style={{ height }}
      aria-busy="true"
    />
  );
}

export default ChartSkeleton;
