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
import { useResponsive } from '../constants/responsive';
import { ROLE_ACCESS_POLICY } from '../config/roleAccess';
import { CORE_MODULES } from '../data/mockProfiles';
import { MOCK_RECENT_ACTIVITIES } from '../data/mockPhase3';
import { IslamicHeader } from '../components/IslamicHeader';
import { AnimatedPressable } from '../components/TabMotion';
import { StatePreviewBar } from '../components/StatePreviewBar';
import { StateViewContainer } from '../components/StateViews';
import { useApp } from '../store/AppContext';
import { useTrustData } from '../store/TrustDataContext';
import { DataViewState, UserRole } from '../types/domain';
import type { MainTabParamList, RootStackParamList } from '../navigation/types';

export const HomeScreen: React.FC = () => {
  const { t } = useTranslation();
  const { user, language, signOut } = useApp();
  const {
    members,
    subscriptions,
    funds,
    donations,
    welfareApplications,
    events,
    volunteers,
    volunteerTasks,
    unreadCount,
    loading,
    refreshAll,
  } = useTrustData();
  const navigation =
    useNavigation<
      NativeStackNavigationProp<RootStackParamList & MainTabParamList>
    >();
  const { horizontalPad, cardGap, twoColumnCardWidth, isSmallPhone } =
    useResponsive();
  const [viewState, setViewState] = useState<DataViewState>('ready');

  const role: UserRole = user?.role ?? 'MEMBER';
  const displayName = language === 'ta' ? user?.fullNameTa : user?.fullName;

  const metrics = useMemo(() => {
    const pendingMembers = members.filter((m) => m.status === 'PENDING').length;
    const scopedWelfare =
      role === 'BENEFICIARY'
        ? welfareApplications.filter(
            (w) =>
              w.applicantId === user?.id ||
              w.applicantName.toLowerCase() ===
                (user?.fullName ?? '').toLowerCase()
          )
        : welfareApplications;
    const pendingWelfare = scopedWelfare.filter(
      (w) => w.status === 'PENDING' || w.status === 'UNDER_REVIEW'
    ).length;
    const pendingSubs = subscriptions.filter((s) => s.status !== 'PAID').length;
    const paidSubs = subscriptions.length - pendingSubs;
    const totalFundsRaised = funds.reduce((acc, f) => acc + f.raisedInr, 0);
    const totalDonated = donations.reduce((acc, d) => acc + d.amountInr, 0);
    const activeCases = scopedWelfare.length;
    const upcomingEvents = events.filter((e) => e.status === 'UPCOMING').length;
    const hours = volunteers.reduce((acc, v) => acc + v.hoursLogged, 0);
    const openTasks = volunteerTasks.filter((v) => v.status === 'OPEN').length;

    return {
      pendingMembers,
      pendingWelfare,
      pendingSubs,
      paidSubs,
      totalFundsRaised,
      totalDonated,
      activeCases,
      upcomingEvents,
      hours,
      openTasks,
    };
  }, [
    role,
    user?.id,
    user?.fullName,
    members,
    welfareApplications,
    subscriptions,
    funds,
    donations,
    events,
    volunteers,
    volunteerTasks,
  ]);

  const roleBanner = useMemo(() => {
    switch (role) {
      case 'ADMIN':
        return {
          title: t('roleDash.ADMIN_title'),
          sub: t('roleDash.ADMIN_sub', {
            pendingMembers: metrics.pendingMembers,
            pendingWelfare: metrics.pendingWelfare,
          }),
          route: 'Welfare' as keyof RootStackParamList,
          icon: 'shield-checkmark' as const,
          btnLabel: t('modules.welfare'),
        };
      case 'DONOR':
        return {
          title: t('roleDash.DONOR_title'),
          sub: t('roleDash.DONOR_sub', {
            total: `₹${metrics.totalDonated.toLocaleString('en-IN')}`,
          }),
          route: 'Donations' as keyof RootStackParamList,
          icon: 'heart' as const,
          btnLabel: t('donations.donateNow'),
        };
      case 'BENEFICIARY':
        return {
          title: t('roleDash.BENEFICIARY_title'),
          sub: t('roleDash.BENEFICIARY_sub', { count: metrics.activeCases }),
          route: 'Welfare' as keyof RootStackParamList,
          icon: 'medkit' as const,
          btnLabel: t('welfare.applyBtn'),
        };
      case 'VOLUNTEER':
        return {
          title: t('roleDash.VOLUNTEER_title'),
          sub: t('roleDash.VOLUNTEER_sub', {
            hours: metrics.hours,
            openTasks: metrics.openTasks,
          }),
          route: 'Volunteers' as keyof RootStackParamList,
          icon: 'hand-left' as const,
          btnLabel: t('modules.volunteers'),
        };
      case 'MEMBER':
      default:
        return {
          title: t('roleDash.MEMBER_title'),
          sub: t('roleDash.MEMBER_sub', {
            pendingSubs: metrics.pendingSubs,
          }),
          route: 'DigitalId' as keyof RootStackParamList,
          icon: 'qr-code' as const,
          btnLabel: t('home.openDigitalId'),
        };
    }
  }, [role, metrics, t]);

  const quickModules = useMemo(() => {
    const allowedIds = ROLE_ACCESS_POLICY[role].permittedModuleIds;
    return CORE_MODULES.filter((m) => allowedIds.includes(m.id)).slice(0, 4);
  }, [role]);

  const roleStats = useMemo(() => {
    if (role === 'ADMIN') {
      return [
        {
          label: t('reports.kpiMembers'),
          value: String(members.length),
          icon: 'people' as const,
        },
        {
          label: t('reports.kpiActiveSubs'),
          value: `${metrics.paidSubs}/${subscriptions.length}`,
          icon: 'card' as const,
        },
        {
          label: t('reports.kpiTotalDonations'),
          value: `₹${metrics.totalFundsRaised.toLocaleString('en-IN')}`,
          icon: 'heart' as const,
        },
        {
          label: t('reports.kpiPendingWelfare'),
          value: String(metrics.pendingWelfare),
          icon: 'medkit' as const,
        },
      ];
    }
    if (role === 'DONOR') {
      return [
        {
          label: t('donations.totalRaised'),
          value: `₹${metrics.totalDonated.toLocaleString('en-IN')}`,
          icon: 'heart' as const,
        },
        {
          label: t('home.statWelfare'),
          value: String(welfareApplications.length),
          icon: 'medkit' as const,
        },
      ];
    }
    if (role === 'BENEFICIARY') {
      return [
        {
          label: t('home.statWelfare'),
          value: String(metrics.activeCases),
          icon: 'medkit' as const,
        },
        {
          label: t('modules.events'),
          value: String(metrics.upcomingEvents),
          icon: 'calendar' as const,
        },
      ];
    }
    if (role === 'VOLUNTEER') {
      return [
        {
          label: t('volunteers.hoursLogged'),
          value: `${metrics.hours}h`,
          icon: 'time' as const,
        },
        {
          label: t('volunteers.openTasks'),
          value: String(metrics.openTasks),
          icon: 'hand-left' as const,
        },
      ];
    }
    return [
      {
        label: t('home.statMembers'),
        value: String(members.length),
        icon: 'people' as const,
      },
      {
        label: t('subscriptions.filterDue'),
        value: String(metrics.pendingSubs),
        icon: 'card' as const,
      },
    ];
  }, [role, metrics, members.length, subscriptions.length, welfareApplications.length, t]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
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
          showGreeting
          title={displayName ?? t('brand.name')}
          subtitle={`${t(`roles.${role}`)} • ${user?.membershipCode ?? ''}`}
        />

        <View style={[styles.body, { paddingHorizontal: horizontalPad }]}>
          {/* Clean Compact Action Strip */}
          <View style={styles.roleStrip}>
            <View style={styles.roleBadge}>
              <Ionicons
                name="shield-checkmark"
                size={14}
                color={Colors.emerald700}
              />
              <Text style={styles.roleBadgeText} numberOfLines={1}>
                {t(`roles.${role}`)}
              </Text>
            </View>
            <View style={styles.stripActions}>
              {role === 'ADMIN' ? (
                <Pressable
                  onPress={() => navigation.navigate('AiAssistant')}
                  style={styles.iconBtn}
                  accessibilityLabel={t('modules.aiAssistant')}
                >
                  <Ionicons
                    name="sparkles-outline"
                    size={16}
                    color={Colors.gold600}
                  />
                </Pressable>
              ) : null}
              <Pressable
                onPress={() => navigation.navigate('Alerts')}
                style={styles.iconBtn}
                accessibilityLabel={t('alerts.title')}
              >
                <Ionicons
                  name="notifications-outline"
                  size={16}
                  color={Colors.emerald800}
                />
                {unreadCount > 0 ? <View style={styles.bellDot} /> : null}
              </Pressable>
              <Pressable onPress={signOut} style={styles.switchBtn}>
                <Text style={styles.switchBtnText}>{t('common.signOut')}</Text>
              </Pressable>
            </View>
          </View>

          <StatePreviewBar value={viewState} onChange={setViewState} />

          <StateViewContainer
            state={viewState}
            onRetry={() => setViewState('ready')}
          >
            {/* Primary Focus Hero Card */}
            <View
              style={[
                styles.roleHighlightCard,
                isSmallPhone && {
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                },
              ]}
            >
              <View style={styles.roleHighlightLeft}>
                <Text style={styles.roleHighlightTitle}>{roleBanner.title}</Text>
                <Text style={styles.roleHighlightText}>{roleBanner.sub}</Text>
              </View>
              <AnimatedPressable
                onPress={() => navigation.navigate(roleBanner.route)}
                style={styles.idQuickBtn}
              >
                <Ionicons
                  name={roleBanner.icon}
                  size={16}
                  color={Colors.white}
                />
                <Text style={styles.idQuickBtnText}>{roleBanner.btnLabel}</Text>
              </AnimatedPressable>
            </View>

            {/* Quick Actions 2x2 Grid + Link to Services Tab */}
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>{t('home.quickAccess')}</Text>
              <Pressable
                onPress={() => navigation.navigate('Services')}
                style={styles.seeAllBtn}
              >
                <Text style={styles.seeAllText}>
                  {t('home.seeAllServices')}
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={13}
                  color={Colors.emerald700}
                />
              </Pressable>
            </View>

            <View style={[styles.quickGrid, { rowGap: cardGap }]}>
              {quickModules.map((mod) => (
                <AnimatedPressable
                  key={mod.id}
                  onPress={() => navigation.navigate(mod.routeName)}
                  style={styles.quickTile}
                >
                  <View
                    style={[
                      styles.moduleIcon,
                      mod.id === 'ai-assistant' && {
                        backgroundColor: Colors.gold100,
                      },
                    ]}
                  >
                    <Ionicons
                      name={mod.icon as keyof typeof Ionicons.glyphMap}
                      size={20}
                      color={
                        mod.id === 'ai-assistant'
                          ? Colors.gold600
                          : Colors.emerald700
                      }
                    />
                  </View>
                  <Text style={styles.quickTileTitle} numberOfLines={2}>
                    {t(mod.titleKey)}
                  </Text>
                </AnimatedPressable>
              ))}
            </View>

            {/* Clean Overview Stats */}
            <Text style={styles.sectionTitle}>{t('home.overviewTitle')}</Text>
            <View style={[styles.statsGrid, { rowGap: cardGap }]}>
              {roleStats.map((item) => (
                <View
                  key={item.label}
                  style={styles.statCard}
                >
                  <View style={styles.statIcon}>
                    <Ionicons
                      name={item.icon}
                      size={17}
                      color={Colors.emerald700}
                    />
                  </View>
                  <Text style={styles.statValue}>{item.value}</Text>
                  <Text style={styles.statLabel} numberOfLines={2}>
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>

            {/* Recent Updates (concise top 3 for Admin) */}
            {role === 'ADMIN' ? (
              <>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>
                    {t('reports.recentActivities')}
                  </Text>
                  <Pressable
                    onPress={() => navigation.navigate('Reports')}
                    style={styles.seeAllBtn}
                  >
                    <Text style={styles.seeAllText}>
                      {t('home.viewReports')}
                    </Text>
                    <Ionicons
                      name="arrow-forward"
                      size={13}
                      color={Colors.emerald700}
                    />
                  </Pressable>
                </View>
                <View style={styles.activityCard}>
                  {MOCK_RECENT_ACTIVITIES.slice(0, 3).map((act, idx) => (
                    <View
                      key={act.id}
                      style={[
                        styles.activityRow,
                        idx === 2 && { borderBottomWidth: 0, paddingBottom: 0 },
                      ]}
                    >
                      <View style={styles.actDot} />
                      <View style={styles.actTextWrap}>
                        <Text style={styles.actTitle}>
                          {language === 'ta' ? act.titleTa : act.titleEn}
                        </Text>
                        <Text style={styles.actMeta}>
                          {act.actor} •{' '}
                          {language === 'ta' ? act.timeTa : act.timeEn}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </>
            ) : null}
          </StateViewContainer>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.ivory },
  scrollContent: { paddingBottom: Spacing.xxxl },
  body: { paddingTop: Spacing.md },
  roleStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.emerald100,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
    flexShrink: 1,
  },
  roleBadgeText: {
    ...Typography.caption,
    color: Colors.emerald800,
    fontWeight: '700',
  },
  stripActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs + 2 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.slate200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: 6,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: Radius.pill,
    backgroundColor: Colors.gold500,
  },
  switchBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.gold500,
    backgroundColor: Colors.gold100,
  },
  switchBtnText: { ...Typography.caption, color: Colors.gold600, fontWeight: '700' },
  roleHighlightCard: {
    backgroundColor: Colors.emerald800,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.gold500,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    ...Shadows.card,
  },
  roleHighlightLeft: { flex: 1 },
  roleHighlightTitle: {
    ...Typography.micro,
    color: Colors.gold200,
    textTransform: 'uppercase',
  },
  roleHighlightText: {
    ...Typography.cardTitle,
    color: Colors.white,
    marginTop: 4,
    lineHeight: 20,
  },
  idQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.emerald600,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.gold200,
  },
  idQuickBtnText: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm + 2,
    marginTop: Spacing.xs,
  },
  sectionTitle: {
    ...Typography.sectionTitle,
    color: Colors.slate900,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  seeAllText: {
    ...Typography.caption,
    color: Colors.emerald700,
    fontWeight: '700',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  quickTile: {
    width: '48.2%',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.slate200,
    gap: Spacing.sm,
    minHeight: 108,
    justifyContent: 'space-between',
    ...Shadows.card,
  },
  moduleIcon: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: Colors.emerald50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTileTitle: {
    ...Typography.cardTitle,
    fontSize: 13.5,
    color: Colors.slate900,
    lineHeight: 18,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
    marginTop: Spacing.sm,
  },
  statCard: {
    width: '48.2%',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md + 2,
    borderWidth: 1,
    borderColor: Colors.slate200,
    ...Shadows.card,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: Colors.emerald50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs + 2,
  },
  statValue: { ...Typography.screenTitle, fontSize: 20, color: Colors.emerald800 },
  statLabel: { ...Typography.caption, color: Colors.slate500, marginTop: 2 },
  activityCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    gap: Spacing.md,
    ...Shadows.card,
  },
  activityRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate100,
    paddingBottom: Spacing.sm,
  },
  actDot: {
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.gold500,
    marginTop: 6,
  },
  actTextWrap: { flex: 1 },
  actTitle: { ...Typography.caption, color: Colors.slate900, fontWeight: '600' },
  actMeta: { ...Typography.micro, color: Colors.slate500, marginTop: 2 },
});
