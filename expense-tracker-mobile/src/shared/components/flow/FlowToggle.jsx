import React from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { SegmentedControl } from "@/shared/components/display/SegmentedControl";

const FLOW_TABS = [
  { id: "all", labelKey: "chart.all", activeClassName: "bg-[#2563eb] text-white" },
  { id: "outflow", labelKey: "dashboard.loss", activeClassName: "bg-[#ef4444] text-white" },
  { id: "inflow", labelKey: "dashboard.gain", activeClassName: "bg-[#10b981] text-white" },
];

/**
 * All / Loss / Gain switch used by every flow page.
 * Controlled: pass `value` (all | outflow | inflow) and `onChange`.
 */
export function FlowToggle({ value, onChange, compact = false, className }) {
  const { t } = useLanguage();

  const options = FLOW_TABS.map((tab) => ({
    value: tab.id,
    label: t(tab.labelKey),
    activeClassName: tab.activeClassName,
  }));

  return (
    <SegmentedControl
      value={value}
      onChange={onChange}
      options={options}
      className={cn("w-full", !compact && "md:flex md:w-auto md:items-center", className)}
      itemClassName={cn(
        "h-9 w-full",
        compact
          ? "px-2 text-xs"
          : "px-3 text-sm md:h-8 md:w-auto md:min-w-[4.5rem] md:px-2 md:text-xs",
      )}
    />
  );
}
