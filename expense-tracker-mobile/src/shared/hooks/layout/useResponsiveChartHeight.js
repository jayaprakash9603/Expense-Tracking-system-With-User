import { useIsMobile, useIsTablet } from "@/shared/hooks/theme/useMediaQuery";

/**
 * Max chart heights per breakpoint, matching the web MonthlyTrendChart
 * (mobile 260px, tablet 320px, desktop 480px) so charts never take over the screen.
 */
export const CHART_MAX_HEIGHT = { mobile: 260, tablet: 320, desktop: 480 };

/**
 * Returns the preferred chart height, capped for the current breakpoint.
 * @param {number} preferredHeight px height requested by the caller
 */
export function useResponsiveChartHeight(preferredHeight) {
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const cap = isMobile
    ? CHART_MAX_HEIGHT.mobile
    : isTablet
      ? CHART_MAX_HEIGHT.tablet
      : CHART_MAX_HEIGHT.desktop;
  return Math.min(preferredHeight, cap);
}

export default useResponsiveChartHeight;
