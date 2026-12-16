import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

export const MOBILE_SHELL_MAX_WIDTH = 460;

export interface ResponsiveMetrics {
  windowWidth: number;
  windowHeight: number;
  contentWidth: number;
  isSmallPhone: boolean;
  isWideViewport: boolean;
  horizontalPad: number;
  cardGap: number;
  twoColumnCardWidth: number;
  chartWidth: number;
}

export function useResponsive(): ResponsiveMetrics {
  const { width, height } = useWindowDimensions();

  return useMemo(() => {
    const isWideViewport = width > 540;
    const contentWidth = isWideViewport ? MOBILE_SHELL_MAX_WIDTH : width;
    const isSmallPhone = contentWidth < 370;
    const horizontalPad = isSmallPhone ? 14 : 18;
    const cardGap = isSmallPhone ? 10 : 12;
    // Subtract 2px for mobile frame border + 2px subpixel buffer so 2 columns never wrap
    const innerWidth = Math.max(260, contentWidth - (isWideViewport ? 2 : 0) - horizontalPad * 2);
    const twoColumnCardWidth = Math.floor((innerWidth - cardGap - 2) / 2);
    const chartWidth = Math.max(220, innerWidth - (isSmallPhone ? 24 : 32));

    return {
      windowWidth: width,
      windowHeight: height,
      contentWidth,
      isSmallPhone,
      isWideViewport,
      horizontalPad,
      cardGap,
      twoColumnCardWidth,
      chartWidth,
    };
  }, [width, height]);
}
