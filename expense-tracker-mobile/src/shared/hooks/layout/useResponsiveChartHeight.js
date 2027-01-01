import { useIsMobile, useIsTablet } from "@/shared/hooks/theme/useMediaQuery";

export const CHART_MAX_HEIGHT = { mobile: 260, tablet: 320, desktop: 480 };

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
