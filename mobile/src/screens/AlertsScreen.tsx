import React, { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { isRoutePermitted } from '../config/roleAccess';
import { IslamicHeader } from '../components/IslamicHeader';
import { StatePreviewBar } from '../components/StatePreviewBar';
import { EmptyState, StateViewContainer } from '../components/StateViews';
import { useApp } from '../store/AppContext';
import { useTrustData } from '../store/TrustDataContext';
import {
  DataViewState,
  NotificationCategory,
  TrustNotification,
} from '../types/domain';
import type { RootStackParamList } from '../navigation/types';

type AlertFilter = 'ALL' | 'UNREAD' | NotificationCategory;

const CATEGORY_ICON: Record<NotificationCategory, keyof typeof Ionicons.glyphMap> = {
  SUBSCRIPTION: 'card-outline',
  TRUST: 'shield-checkmark-outline',
  WELFARE: 'medkit-outline',
  EVENT: 'calendar-outline',
};

export const AlertsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { user, language } = useApp();
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    loading,
    refreshAll,
  } = useTrustData();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [viewState, setViewState] = useState<DataViewState>('ready');
  const [filter, setFilter] = useState<AlertFilter>('ALL');

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'ALL') return true;
      if (filter === 'UNREAD') return !n.read;
      return n.category === filter;
    });
  }, [notifications, filter]);

  const handlePressNotification = (item: TrustNotification) => {
    markNotificationRead(item.id);
    if (item.targetRoute && isRoutePermitted(user?.role, item.targetRoute)) {
      navigation.navigate(item.targetRoute);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => {
              void refreshAll();
            }}
            tintColor={Colors.emerald700}
            colors={[Colors.emerald700]}
          />
        }
      >
        <IslamicHeader
          title={t('alerts.title')}
          subtitle={t('alerts.subtitle')}
        />

        <View style={styles.body}>
          <View style={styles.topActions}>
            <Text style={styles.unreadLabel}>
              {unreadCount > 0
                ? t('alerts.unreadBadge', { count: unreadCount })
                : t('alerts.allCaughtUp')}
            </Text>
            {unreadCount > 0 ? (
              <Pressable onPress={markAllNotificationsRead} style={styles.markBtn}>
                <Ionicons
                  name="checkmark-done-outline"
                  size={15}
                  color={Colors.emerald800}
                />
                <Text style={styles.markBtnText}>{t('alerts.markAllRead')}</Text>
              </Pressable>
            ) : null}
          </View>

          <StatePreviewBar value={viewState} onChange={setViewState} />

          <StateViewContainer
            state={viewState}
            onRetry={() => setViewState('ready')}
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {(
                [
                  'ALL',
                  'UNREAD',
                  'SUBSCRIPTION',
                  'TRUST',
                  'WELFARE',
                  'EVENT',
                ] as AlertFilter[]
              ).map((cat) => {
                const active = filter === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setFilter(cat)}
                    style={[styles.filterPill, active && styles.filterPillActive]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        active && styles.filterTextActive,
                      ]}
                    >
                      {t(`alerts.cat${cat}`)}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {filtered.length === 0 ? (
              <EmptyState icon="notifications-off-outline" />
            ) : (
              <View style={styles.list}>
                {filtered.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => handlePressNotification(item)}
                    style={({ pressed }) => [
                      styles.card,
                      !item.read && styles.cardUnread,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.iconCircle,
                        !item.read && styles.iconCircleUnread,
                      ]}
                    >
                      <Ionicons
                        name={CATEGORY_ICON[item.category]}
                        size={20}
                        color={Colors.emerald700}
                      />
                    </View>
                    <View style={styles.content}>
                      <View style={styles.rowTop}>
                        <Text style={styles.title}>
                          {language === 'ta' ? item.titleTa : item.titleEn}
                        </Text>
                        <View style={styles.timeWrap}>
                          {!item.read ? <View style={styles.unreadDot} /> : null}
                          <Text style={styles.time}>
                            {language === 'ta'
                              ? item.timestampTa
                              : item.timestampEn}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.desc}>
                        {language === 'ta' ? item.bodyTa : item.bodyEn}
                      </Text>
                      {item.targetRoute ? (
                        <Text style={styles.tapLink}>
                          {t('alerts.tapToOpen')} →
                        </Text>
                      ) : null}
                    </View>
                  </Pressable>
                ))}
              </View>
            )}
          </StateViewContainer>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.ivory,
  },
  scrollContent: {
    paddingBottom: Spacing.xxxl,
  },
  body: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  topActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  unreadLabel: {
    ...Typography.caption,
    color: Colors.slate700,
    fontWeight: '700',
  },
  markBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.emerald100,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
  },
  markBtnText: {
    ...Typography.caption,
    color: Colors.emerald800,
    fontWeight: '700',
  },
  filterRow: {
    gap: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  filterPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.slate200,
  },
  filterPillActive: {
    backgroundColor: Colors.emerald700,
    borderColor: Colors.emerald700,
  },
  filterText: {
    ...Typography.caption,
    color: Colors.slate700,
  },
  filterTextActive: {
    color: Colors.white,
    fontWeight: '700',
  },
  list: {
    gap: Spacing.md,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    gap: Spacing.md,
    ...Shadows.card,
  },
  cardUnread: {
    borderColor: Colors.emerald600,
    backgroundColor: Colors.emerald50,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: Colors.emerald50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleUnread: {
    backgroundColor: Colors.white,
  },
  content: {
    flex: 1,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.cardTitle,
    color: Colors.slate900,
    flex: 1,
  },
  timeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.gold500,
  },
  time: {
    ...Typography.micro,
    color: Colors.slate500,
  },
  desc: {
    ...Typography.body,
    color: Colors.slate500,
    marginTop: 4,
  },
  tapLink: {
    ...Typography.micro,
    color: Colors.emerald700,
    marginTop: Spacing.xs + 2,
  },
  pressed: {
    opacity: 0.88,
  },
});
