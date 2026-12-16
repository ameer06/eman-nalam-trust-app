import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { useTrustData } from '../store/TrustDataContext';
import { BackendSyncBanner } from './BackendSyncBanner';
import { DataViewState } from '../types/domain';

export const LoadingState: React.FC<{ message?: string }> = ({ message }) => {
  const { t } = useTranslation();
  const pulseAnim = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.45,
          duration: 700,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  return (
    <View style={styles.loadingWrap}>
      <View style={styles.container}>
        <View style={styles.iconCircle}>
          <ActivityIndicator size="large" color={Colors.emerald700} />
        </View>
        <Text style={styles.title}>{message ?? t('common.loading')}</Text>
      </View>

      <Animated.View style={[styles.skeletonRow, { opacity: pulseAnim }]}>
        <View style={styles.skeletonKpi} />
        <View style={styles.skeletonKpi} />
      </Animated.View>

      {[0, 1].map((idx) => (
        <Animated.View
          key={idx}
          style={[styles.skeletonCard, { opacity: pulseAnim }]}
        >
          <View style={[styles.skeletonLine, { width: '58%', height: 14 }]} />
          <View style={[styles.skeletonLine, { width: '88%' }]} />
          <View style={[styles.skeletonLine, { width: '42%' }]} />
        </Animated.View>
      ))}
    </View>
  );
};

export const EmptyState: React.FC<{
  title?: string;
  subtitle?: string;
  icon?: keyof typeof Ionicons.glyphMap;
}> = ({ title, subtitle, icon = 'folder-open-outline' }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={28} color={Colors.emerald700} />
      </View>
      <Text style={styles.title}>{title ?? t('common.emptyTitle')}</Text>
      <Text style={styles.subtitle}>{subtitle ?? t('common.emptySubtitle')}</Text>
    </View>
  );
};

export const ErrorState: React.FC<{
  title?: string;
  subtitle?: string;
  onRetry?: () => void;
}> = ({ title, subtitle, onRetry }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <View style={[styles.iconCircle, styles.errorCircle]}>
        <Ionicons name="alert-circle-outline" size={28} color={Colors.danger} />
      </View>
      <Text style={styles.title}>{title ?? t('common.errorTitle')}</Text>
      <Text style={styles.subtitle}>{subtitle ?? t('common.errorSubtitle')}</Text>
      {onRetry ? (
        <Pressable
          style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
          onPress={onRetry}
        >
          <Ionicons name="refresh" size={16} color={Colors.white} />
          <Text style={styles.retryText}>{t('common.retry')}</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

export const StateViewContainer: React.FC<{
  state: DataViewState;
  onRetry?: () => void;
  emptyTitle?: string;
  emptySubtitle?: string;
  children: React.ReactNode;
}> = ({ state, onRetry, emptyTitle, emptySubtitle, children }) => {
  const { loading, syncError, refreshAll } = useTrustData();
  const effectiveState: DataViewState =
    state === 'ready' && loading ? 'loading' : state;
  const handleRetry = () => {
    if (syncError) {
      void refreshAll();
    }
    onRetry?.();
  };

  if (effectiveState === 'loading') return <LoadingState />;
  if (effectiveState === 'empty') {
    return (
      <>
        <BackendSyncBanner />
        <EmptyState title={emptyTitle} subtitle={emptySubtitle} />
      </>
    );
  }
  if (effectiveState === 'error') {
    return (
      <ErrorState
        subtitle={syncError ?? undefined}
        onRetry={handleRetry}
      />
    );
  }
  return (
    <>
      <BackendSyncBanner />
      {children}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    padding: Spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.md,
    ...Shadows.card,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: Radius.pill,
    backgroundColor: Colors.emerald50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.emerald100,
  },
  errorCircle: {
    backgroundColor: Colors.dangerBg,
    borderColor: '#F5D0CD',
  },
  title: {
    ...Typography.cardTitle,
    color: Colors.slate900,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.slate500,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.emerald700,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.pill,
  },
  retryText: {
    ...Typography.caption,
    color: Colors.white,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
  loadingWrap: {
    gap: Spacing.sm,
  },
  skeletonRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  skeletonKpi: {
    flex: 1,
    height: 76,
    borderRadius: Radius.md,
    backgroundColor: Colors.emerald100,
    borderWidth: 1,
    borderColor: Colors.slate200,
  },
  skeletonCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  skeletonLine: {
    height: 11,
    borderRadius: Radius.pill,
    backgroundColor: Colors.slate200,
  },
});
