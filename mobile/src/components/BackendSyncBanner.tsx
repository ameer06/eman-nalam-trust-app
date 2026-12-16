import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Spacing, Typography } from '../constants/theme';
import { useApp } from '../store/AppContext';
import { useTrustData } from '../store/TrustDataContext';

export const BackendSyncBanner: React.FC = () => {
  const { t } = useTranslation();
  const { backendMode, setBackendMode } = useApp();
  const { loading, syncError, dataSource, refreshAll, clearSyncError } =
    useTrustData();

  if (backendMode === 'MOCK' && !loading && !syncError) {
    return null;
  }

  if (loading) {
    return (
      <View style={[styles.banner, styles.loadingBanner]}>
        <ActivityIndicator size="small" color={Colors.emerald700} />
        <Text style={styles.loadingText}>{t('sync.syncing')}</Text>
      </View>
    );
  }

  if (syncError) {
    return (
      <View style={[styles.banner, styles.errorBanner]}>
        <View style={styles.rowTop}>
          <Ionicons name="cloud-offline-outline" size={18} color={Colors.danger} />
          <View style={styles.textWrap}>
            <Text style={styles.errorTitle}>
              {dataSource === 'FALLBACK'
                ? t('sync.fallbackActive')
                : t('sync.apiErrorTitle')}
            </Text>
            <Text style={styles.errorDetail}>{syncError}</Text>
          </View>
        </View>
        <View style={styles.actionsRow}>
          <Pressable onPress={() => void refreshAll()} style={styles.retryBtn}>
            <Ionicons name="refresh" size={14} color={Colors.white} />
            <Text style={styles.retryBtnText}>{t('common.retry')}</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              clearSyncError();
              setBackendMode('MOCK');
            }}
            style={styles.fallbackBtn}
          >
            <Text style={styles.fallbackBtnText}>{t('sync.useDemoMode')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (dataSource === 'LIVE') {
    return (
      <View style={[styles.banner, styles.liveBanner]}>
        <View style={styles.liveLeft}>
          <Ionicons name="cloud-done-outline" size={16} color={Colors.emerald800} />
          <Text style={styles.liveText}>{t('sync.liveConnected')}</Text>
        </View>
        <Pressable onPress={() => void refreshAll()} style={styles.refreshChip}>
          <Ionicons name="refresh" size={14} color={Colors.emerald700} />
          <Text style={styles.refreshText}>{t('sync.refresh')}</Text>
        </Pressable>
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  banner: {
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  loadingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.emerald50,
    borderColor: Colors.emerald100,
  },
  loadingText: {
    ...Typography.caption,
    color: Colors.emerald800,
    fontWeight: '600',
  },
  liveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.emerald50,
    borderColor: Colors.emerald100,
  },
  liveLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    flex: 1,
  },
  liveText: {
    ...Typography.caption,
    color: Colors.emerald800,
    fontWeight: '700',
  },
  refreshChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.emerald100,
  },
  refreshText: {
    ...Typography.micro,
    color: Colors.emerald700,
    fontWeight: '700',
  },
  errorBanner: {
    backgroundColor: Colors.dangerBg,
    borderColor: '#F5D0CD',
    gap: Spacing.sm,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  textWrap: { flex: 1 },
  errorTitle: {
    ...Typography.caption,
    color: Colors.danger,
    fontWeight: '700',
  },
  errorDetail: {
    ...Typography.micro,
    color: Colors.slate700,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.danger,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  retryBtnText: {
    ...Typography.micro,
    color: Colors.white,
    fontWeight: '700',
  },
  fallbackBtn: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.slate300,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  fallbackBtnText: {
    ...Typography.micro,
    color: Colors.slate700,
    fontWeight: '700',
  },
});
