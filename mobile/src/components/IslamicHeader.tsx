import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Spacing, Typography } from '../constants/theme';
import { useResponsive } from '../constants/responsive';
import { useTrustData } from '../store/TrustDataContext';
import { LanguageToggle } from './LanguageToggle';

interface IslamicHeaderProps {
  title: string;
  subtitle?: string;
  showGreeting?: boolean;
}

export const IslamicHeader: React.FC<IslamicHeaderProps> = ({
  title,
  subtitle,
  showGreeting = false,
}) => {
  const { t } = useTranslation();
  const { isSmallPhone, horizontalPad } = useResponsive();
  const { dataSource } = useTrustData();
  const badgeLabel =
    dataSource === 'LIVE' ? t('sync.liveShort') : t('brand.prototypeBadge');

  return (
    <View
      style={[
        styles.wrapper,
        {
          paddingHorizontal: horizontalPad,
          paddingTop: isSmallPhone ? Spacing.sm + 2 : Spacing.md,
          paddingBottom: isSmallPhone ? Spacing.md + 2 : Spacing.lg + 2,
        },
      ]}
    >
      {/* Subtle geometric arch & crescent ornament */}
      <View style={styles.ornamentContainer} pointerEvents="none">
        <Svg width={150} height={110} viewBox="0 0 150 110">
          <Path
            d="M35 110 V52 C35 28 75 10 75 10 C75 10 115 28 115 52 V110"
            stroke="rgba(239, 224, 185, 0.22)"
            strokeWidth={1.5}
            fill="none"
          />
          <Circle
            cx={118}
            cy={28}
            r={18}
            stroke="rgba(239, 224, 185, 0.22)"
            strokeWidth={1.5}
            fill="none"
          />
          <Circle
            cx={124}
            cy={24}
            r={14}
            fill={Colors.emerald800}
          />
        </Svg>
      </View>

      <View style={styles.topRow}>
        <View style={styles.prototypeChip}>
          <View
            style={[
              styles.goldDot,
              dataSource === 'LIVE' && { backgroundColor: '#4ADE80' },
            ]}
          />
          <Text style={styles.prototypeText}>{badgeLabel}</Text>
        </View>
        <LanguageToggle variant="dark" />
      </View>

      {showGreeting ? (
        <Text style={styles.greeting}>{t('brand.greeting')}</Text>
      ) : null}
      <Text style={[styles.title, isSmallPhone && { fontSize: 21 }]}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: Colors.emerald800,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
    overflow: 'hidden',
    borderBottomWidth: 2,
    borderBottomColor: Colors.gold500,
  },
  ornamentContainer: {
    position: 'absolute',
    right: -10,
    bottom: -8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  prototypeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs + 2,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.pill,
  },
  goldDot: {
    width: 7,
    height: 7,
    borderRadius: Radius.pill,
    backgroundColor: Colors.gold500,
  },
  prototypeText: {
    ...Typography.micro,
    color: Colors.gold200,
  },
  greeting: {
    ...Typography.caption,
    color: Colors.gold200,
    marginBottom: Spacing.xs,
    letterSpacing: 0.4,
  },
  title: {
    ...Typography.heroTitle,
    color: Colors.white,
  },
  subtitle: {
    ...Typography.body,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: Spacing.xs,
  },
});
