import React from "react";
import { RadialBarChart, RadialBar, PolarAngleAxis } from "recharts";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import { MaskedChartTooltipContent } from "./MaskedChartTooltip";
import { ChartEmptyState } from "./ChartEmptyState";
import { CHART_HEIGHTS, CHART_ANIMATION } from "@/config/chart/chartConfig";
import { useResponsiveChartHeight } from "@/shared/hooks/layout/useResponsiveChartHeight";
import { cn } from "@/lib/utils";

export function AppRadialChart({
  data,
  config,
  dataKey = "percentage",
  height = CHART_HEIGHTS.compact,
  className,
  showTooltip = true,
  innerRadius = 80,
  outerRadius = 110,
  startAngle = 90,
  endAngle = -270,
  showLabel = true,
  children,
}) {
  const chartHeight = useResponsiveChartHeight(height);
  if (!data?.length) return <ChartEmptyState height={chartHeight} className={className} />;

  return (
    <ChartContainer config={config} className={cn("w-full", className)} style={{ height: chartHeight }}>
      <RadialBarChart
        data={data}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        accessibilityLayer
      >
        <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
        {showTooltip && <ChartTooltip content={<MaskedChartTooltipContent />} />}
        <RadialBar
          dataKey={dataKey}
          background
          cornerRadius={10}
          animationDuration={CHART_ANIMATION.duration}
        />
        {showLabel && data[0] && (
          <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-foreground text-2xl font-bold">
            {data[0][dataKey]}%
          </text>
        )}
        {children}
      </RadialBarChart>
    </ChartContainer>
  );
}
