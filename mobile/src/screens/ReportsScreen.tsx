import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Line, Polygon, Polyline } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { useResponsive } from '../constants/responsive';
import {
  MOCK_MONTHLY_TRENDS,
  MOCK_RECENT_ACTIVITIES,
} from '../data/mockPhase3';
import { MotionCard } from '../components/TabMotion';
import { StatePreviewBar } from '../components/StatePreviewBar';
import { StateViewContainer } from '../components/StateViews';
import { useApp } from '../store/AppContext';
import { useTrustData } from '../store/TrustDataContext';
import { DataViewState, WelfareCategory, WelfareStatus } from '../types/domain';

export const ReportsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useApp();
  const {
    funds,
    welfareApplications,
    members,
    subscriptions,
    events,
    volunteers,
    volunteerTasks,
  } = useTrustData();

  const [viewState, setViewState] = useState<DataViewState>('ready');
  const { horizontalPad, cardGap, chartWidth } = useResponsive();

  const summary = useMemo(() => {
    const totalRaised = funds.reduce((s, f) => s + f.raisedInr, 0);
    const totalDisbursed = funds.reduce((s, f) => s + f.disbursedInr, 0);
    const utilizationPct =
      totalRaised > 0 ? Math.round((totalDisbursed / totalRaised) * 100) : 0;

    const verifiedMembers = members.filter((m) => m.status === 'VERIFIED').length;
    const paidSubs = subscriptions.filter((s) => s.status === 'PAID').length;
    const dueSubs = subscriptions.length - paidSubs;
    const subscriptionCollectedInr = subscriptions
      .filter((s) => s.status === 'PAID')
      .reduce((acc, s) => acc + s.amountInr, 0);
    const subscriptionOutstandingInr = subscriptions
      .filter((s) => s.status !== 'PAID')
      .reduce((acc, s) => acc + s.amountInr, 0);
    const collectionPct =
      subscriptions.length > 0
        ? Math.round((paidSubs / subscriptions.length) * 100)
        : 0;

    const pendingWelfare = welfareApplications.filter(
      (w) => w.status === 'PENDING' || w.status === 'UNDER_REVIEW'
    ).length;
    const upcomingEvents = events.filter((e) => e.status === 'UPCOMING').length;
    const volunteerHours = volunteers.reduce((acc, v) => acc + v.hoursLogged, 0);
    const completedTasks = volunteerTasks.filter(
      (vt) => vt.status === 'COMPLETED'
    ).length;

    const categories: WelfareCategory[] = [
      'EDUCATION',
      'MEDICAL',
      'FINANCIAL',
      'EMERGENCY',
      'OTHER',
    ];
    const welfareByCategory = categories.map((cat) => ({
      cat,
      count: welfareApplications.filter((w) => w.category === cat).length,
    }));

    const statuses: WelfareStatus[] = [
      'PENDING',
      'UNDER_REVIEW',
      'APPROVED',
      'REJECTED',
      'DISBURSED',
    ];
    const welfareByStatus = statuses.map((st) => ({
      status: st,
      count: welfareApplications.filter((w) => w.status === st).length,
    }));

    return {
      totalRaised,
      totalDisbursed,
      utilizationPct,
      verifiedMembers,
      paidSubs,
      dueSubs,
      subscriptionCollectedInr,
      subscriptionOutstandingInr,
      collectionPct,
      pendingWelfare,
      upcomingEvents,
      volunteerHours,
      completedTasks,
      welfareByCategory,
      welfareByStatus,
    };
  }, [
    funds,
    welfareApplications,
    members,
    subscriptions,
    events,
    volunteers,
    volunteerTasks,
  ]);

  const maxMonthlyDonation = Math.max(
    ...MOCK_MONTHLY_TRENDS.map((m) => m.donationsInr)
  );
  const minMembers = Math.min(...MOCK_MONTHLY_TRENDS.map((m) => m.membersTotal));
  const maxMembers = Math.max(...MOCK_MONTHLY_TRENDS.map((m) => m.membersTotal));

  const growthPoints = MOCK_MONTHLY_TRENDS.map((pt, idx) => {
    const x = 18 + idx * 46;
    const norm =
      maxMembers > minMembers
        ? (pt.membersTotal - minMembers) / (maxMembers - minMembers)
        : 0.5;
    const y = 76 - norm * 56;
    return { x, y, ...pt };
  });

  const polylineCoords = growthPoints.map((p) => `${p.x},${p.y}`).join(' ');

  const areaPoints = `18,86 ${polylineCoords} ${growthPoints[growthPoints.length - 1].x},86`;

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (circumference * summary.utilizationPct) / 100;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { padding: horizontalPad, paddingBottom: Spacing.xxxl }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>{t('reports.title')}</Text>
      <Text style={styles.subtitle}>{t('reports.subtitle')}</Text>

      <StatePreviewBar value={viewState} onChange={setViewState} />

      <StateViewContainer
        state={viewState}
        onRetry={() => setViewState('ready')}
      >
        {/* 6 Core Admin KPIs */}
        <View style={[styles.kpiGrid, { rowGap: cardGap }]}>
          <MotionCard index={0} style={styles.kpiCard}>
            <Text style={styles.kpiVal}>{members.length}</Text>
            <Text style={styles.kpiLbl}>{t('reports.kpiMembers')}</Text>
          </MotionCard>
          <MotionCard index={1} style={styles.kpiCard}>
            <Text style={styles.kpiVal}>
              {summary.paidSubs}/{subscriptions.length}
            </Text>
            <Text style={styles.kpiLbl}>{t('reports.kpiActiveSubs')}</Text>
          </MotionCard>
          <MotionCard index={2} style={styles.kpiCard}>
            <Text style={styles.kpiVal}>
              ₹{summary.totalRaised.toLocaleString('en-IN')}
            </Text>
            <Text style={styles.kpiLbl}>{t('reports.kpiTotalDonations')}</Text>
          </MotionCard>
          <MotionCard index={3} style={[styles.kpiCard, styles.kpiGold]}>
            <Text style={[styles.kpiVal, { color: Colors.gold600 }]}>
              {summary.pendingWelfare}
            </Text>
            <Text style={styles.kpiLbl}>{t('reports.kpiPendingWelfare')}</Text>
          </MotionCard>
          <MotionCard index={4} style={styles.kpiCard}>
            <Text style={styles.kpiVal}>{summary.upcomingEvents}</Text>
            <Text style={styles.kpiLbl}>{t('reports.kpiUpcomingEvents')}</Text>
          </MotionCard>
          <MotionCard index={5} style={styles.kpiCard}>
            <Text style={styles.kpiVal}>
              {volunteers.length} ({summary.volunteerHours}h)
            </Text>
            <Text style={styles.kpiLbl}>{t('reports.kpiVolunteerStats')}</Text>
          </MotionCard>
        </View>

        {/* Monthly Donation vs Disbursed Chart */}
        <View style={styles.card}>
          <View style={styles.chartHeader}>
            <Text style={[styles.cardTitle, { marginBottom: 0 }]}>
              {t('reports.monthlyDonationChart')}
            </Text>
            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: Colors.emerald700 }]} />
                <Text style={styles.legendText}>{t('reports.legendDonations')}</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: Colors.gold500 }]} />
                <Text style={styles.legendText}>{t('reports.legendDisbursed')}</Text>
              </View>
            </View>
          </View>
          <View style={styles.barChartRow}>
            {MOCK_MONTHLY_TRENDS.map((m) => {
              const hPct = Math.round((m.donationsInr / maxMonthlyDonation) * 100);
              const dPct = Math.round((m.disbursedInr / maxMonthlyDonation) * 100);
              return (
                <View key={m.month} style={styles.barCol}>
                  <Text style={styles.barAmt}>
                    {Math.round(m.donationsInr / 1000)}k
                  </Text>
                  <View style={styles.dualBarPair}>
                    <View style={styles.barTrackVert}>
                      <View
                        style={[
                          styles.barFillVert,
                          { height: `${Math.max(10, hPct)}%` },
                        ]}
                      />
                    </View>
                    <View style={styles.barTrackVert}>
                      <View
                        style={[
                          styles.barFillVert,
                          {
                            height: `${Math.max(8, dPct)}%`,
                            backgroundColor: Colors.gold500,
                          },
                        ]}
                      />
                    </View>
                  </View>
                  <Text style={styles.barMonth}>{m.month}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Membership Growth Chart */}
        <View style={styles.card}>
          <View style={styles.chartHeader}>
            <Text style={[styles.cardTitle, { marginBottom: 0 }]}>
              {t('reports.membershipGrowthChart')}
            </Text>
            <View style={styles.growthBadge}>
              <Text style={styles.growthBadgeText}>{t('reports.membersGrowthTag')}</Text>
            </View>
          </View>
          <View style={styles.svgCenter}>
            <Svg width={chartWidth} height={Math.round((chartWidth * 100) / 270)} viewBox="0 0 270 100">
              <Line x1={12} y1={24} x2={258} y2={24} stroke={Colors.slate200} strokeDasharray="4,4" strokeWidth={1} />
              <Line x1={12} y1={54} x2={258} y2={54} stroke={Colors.slate200} strokeDasharray="4,4" strokeWidth={1} />
              <Line x1={12} y1={86} x2={258} y2={86} stroke={Colors.slate300} strokeWidth={1} />
              <Polygon fill="rgba(15, 107, 78, 0.12)" points={areaPoints} />
              <Polyline
                fill="none"
                stroke={Colors.emerald700}
                strokeWidth={3}
                points={polylineCoords}
              />
              {growthPoints.map((pt) => (
                <Circle
                  key={pt.month}
                  cx={pt.x}
                  cy={pt.y}
                  r={4.5}
                  fill={Colors.gold500}
                  stroke={Colors.emerald900}
                  strokeWidth={1.5}
                />
              ))}
            </Svg>
          </View>
          <View style={styles.growthLabels}>
            {growthPoints.map((pt) => (
              <View key={pt.month} style={styles.growthCol}>
                <Text style={styles.growthVal}>{pt.membersTotal}</Text>
                <Text style={styles.growthMon}>{pt.month}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Trust Fund Collection vs Target */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('reports.fundProgress')}</Text>
          <View style={styles.barList}>
            {funds.map((fund) => {
              const pct = fund.targetInr > 0
                ? Math.min(100, Math.round((fund.raisedInr / fund.targetInr) * 100))
                : 0;
              return (
                <View key={fund.id} style={styles.barItem}>
                  <View style={styles.barTop}>
                    <Text style={styles.barLabel}>
                      {language === 'ta' ? fund.titleTa : fund.titleEn}
                    </Text>
                    <Text style={styles.barVal}>{pct}%</Text>
                  </View>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${pct}%` }]} />
                  </View>
                  <Text style={styles.actMeta}>
                    {t('reports.raisedShort')}: ₹{fund.raisedInr.toLocaleString('en-IN')} /{' '}
                    {t('reports.targetShort')}: ₹{fund.targetInr.toLocaleString('en-IN')} •{' '}
                    {t('reports.disbursedShort')}: ₹{fund.disbursedInr.toLocaleString('en-IN')}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Subscription Statistics */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('reports.subscriptionStats')}</Text>
          <View style={styles.healthRow}>
            <Text style={styles.healthLabel}>{t('reports.paidLabel')}</Text>
            <Text style={[styles.healthVal, { color: Colors.success }]}>
              {summary.paidSubs}
            </Text>
          </View>
          <View style={styles.healthRow}>
            <Text style={styles.healthLabel}>{t('reports.subscriptionCollected')}</Text>
            <Text style={[styles.healthVal, { color: Colors.success }]}>
              ₹{summary.subscriptionCollectedInr.toLocaleString('en-IN')}
            </Text>
          </View>
          <View style={styles.healthRow}>
            <Text style={styles.healthLabel}>{t('reports.dueLabel')}</Text>
            <Text style={[styles.healthVal, { color: Colors.warning }]}>
              {summary.dueSubs}
            </Text>
          </View>
          <View style={styles.healthRow}>
            <Text style={styles.healthLabel}>{t('reports.subscriptionOutstanding')}</Text>
            <Text style={[styles.healthVal, { color: Colors.warning }]}>
              ₹{summary.subscriptionOutstandingInr.toLocaleString('en-IN')}
            </Text>
          </View>
          <View style={[styles.healthRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.healthLabel}>{t('reports.collectionRate')}</Text>
            <Text style={styles.healthVal}>{summary.collectionPct}%</Text>
          </View>
          <View style={styles.track}>
            <View
              style={[styles.fill, { width: `${summary.collectionPct}%` }]}
            />
          </View>
        </View>

        {/* Welfare Application Statistics (By Status & Category) */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('reports.welfareStatusStats')}</Text>
          <View style={styles.barList}>
            {summary.welfareByStatus.map((row) => {
              const max = Math.max(1, welfareApplications.length);
              const pct = Math.round((row.count / max) * 100);
              return (
                <View key={row.status} style={styles.barItem}>
                  <View style={styles.barTop}>
                    <Text style={styles.barLabel}>
                      {t(`welfare.status${row.status}`)}
                    </Text>
                    <Text style={styles.barVal}>{row.count}</Text>
                  </View>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${pct}%` }]} />
                  </View>
                </View>
              );
            })}
          </View>

          <Text style={[styles.cardTitle, { marginTop: Spacing.lg }]}>
            {t('reports.welfareBreakdown')}
          </Text>
          <View style={styles.barList}>
            {summary.welfareByCategory.map((row) => {
              const max = Math.max(1, welfareApplications.length);
              const pct = Math.round((row.count / max) * 100);
              return (
                <View key={row.cat} style={styles.barItem}>
                  <View style={styles.barTop}>
                    <Text style={styles.barLabel}>
                      {t(`welfare.cat${row.cat}`)}
                    </Text>
                    <Text style={styles.barVal}>{row.count}</Text>
                  </View>
                  <View style={styles.track}>
                    <View
                      style={[
                        styles.fill,
                        { width: `${pct}%`, backgroundColor: Colors.gold500 },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Fund Utilization Card with SVG Donut */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('reports.fundUtilization')}</Text>
          <View style={styles.donutRow}>
            <View style={styles.donutWrap}>
              <Svg width={96} height={96} viewBox="0 0 96 96">
                <Circle
                  cx={48}
                  cy={48}
                  r={radius}
                  stroke={Colors.slate200}
                  strokeWidth={10}
                  fill="none"
                />
                <Circle
                  cx={48}
                  cy={48}
                  r={radius}
                  stroke={Colors.emerald700}
                  strokeWidth={10}
                  fill="none"
                  strokeDasharray={`${circumference}`}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  rotation="-90"
                  origin="48, 48"
                />
              </Svg>
              <Text style={styles.donutPct}>{summary.utilizationPct}%</Text>
            </View>
            <View style={styles.donutMetrics}>
              <Text style={styles.metricLabel}>{t('donations.totalRaised')}</Text>
              <Text style={styles.metricVal}>
                ₹{summary.totalRaised.toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.metricLabel, { marginTop: Spacing.sm }]}>
                {t('donations.totalDisbursed')}
              </Text>
              <Text style={[styles.metricVal, { color: Colors.gold600 }]}>
                ₹{summary.totalDisbursed.toLocaleString('en-IN')}
              </Text>
            </View>
          </View>
        </View>

        {/* Recent Activities */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('reports.recentActivities')}</Text>
          <View style={styles.activityList}>
            {MOCK_RECENT_ACTIVITIES.map((act) => (
              <View key={act.id} style={styles.activityItem}>
                <View style={styles.actIcon}>
                  <Ionicons
                    name="pulse-outline"
                    size={16}
                    color={Colors.emerald700}
                  />
                </View>
                <View style={styles.actBody}>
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
        </View>

        <View style={styles.noticeCard}>
          <Text style={styles.noticeText}>{t('reports.prototypeNotice')}</Text>
        </View>
      </StateViewContainer>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.ivory },
  content: { padding: Spacing.xl, paddingBottom: Spacing.xxxl },
  title: { ...Typography.screenTitle, color: Colors.slate900 },
  subtitle: {
    ...Typography.body,
    color: Colors.slate500,
    marginTop: 2,
    marginBottom: Spacing.md,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  kpiCard: {
    width: '48.2%',
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.slate200,
    ...Shadows.card,
  },
  kpiGold: { backgroundColor: Colors.gold100, borderColor: Colors.gold200 },
  kpiVal: { ...Typography.sectionTitle, color: Colors.emerald800 },
  kpiLbl: { ...Typography.micro, color: Colors.slate500, marginTop: 2 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    marginBottom: Spacing.lg,
    ...Shadows.card,
  },
  cardTitle: {
    ...Typography.sectionTitle,
    color: Colors.slate900,
    marginBottom: Spacing.md,
  },
  barChartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
    paddingTop: Spacing.sm,
  },
  barCol: { flex: 1, alignItems: 'center', height: '100%' },
  barAmt: { ...Typography.micro, color: Colors.slate500, marginBottom: 4 },
  barTrackVert: {
    flex: 1,
    width: 11,
    backgroundColor: Colors.slate100,
    borderRadius: Radius.pill,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  dualBarPair: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    flexWrap: 'wrap',
  },
  legendRow: { flexDirection: 'row', gap: Spacing.md, alignItems: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 9, height: 9, borderRadius: Radius.pill },
  legendText: { ...Typography.micro, color: Colors.slate700 },
  growthBadge: {
    backgroundColor: Colors.emerald50,
    borderWidth: 1,
    borderColor: Colors.emerald100,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  growthBadgeText: {
    ...Typography.micro,
    color: Colors.emerald800,
    fontWeight: '700',
  },
  barFillVert: {
    width: '100%',
    backgroundColor: Colors.emerald700,
    borderRadius: Radius.pill,
  },
  barMonth: { ...Typography.micro, color: Colors.slate700, marginTop: 6 },
  svgCenter: { alignItems: 'center' },
  growthLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  growthCol: { alignItems: 'center', flex: 1 },
  growthVal: { ...Typography.micro, color: Colors.emerald800 },
  growthMon: { ...Typography.micro, color: Colors.slate500 },
  donutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  donutWrap: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutPct: {
    position: 'absolute',
    ...Typography.cardTitle,
    color: Colors.emerald800,
  },
  donutMetrics: { flex: 1 },
  metricLabel: { ...Typography.micro, color: Colors.slate500 },
  metricVal: { ...Typography.screenTitle, color: Colors.emerald800 },
  barList: { gap: Spacing.md },
  barItem: { gap: 4 },
  barTop: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.sm },
  barLabel: { ...Typography.caption, color: Colors.slate700, flex: 1 },
  barVal: { ...Typography.caption, color: Colors.emerald800, fontWeight: '700' },
  track: {
    height: 7,
    backgroundColor: Colors.slate100,
    borderRadius: Radius.pill,
    overflow: 'hidden',
    marginTop: 4,
  },
  fill: {
    height: '100%',
    backgroundColor: Colors.emerald600,
    borderRadius: Radius.pill,
  },
  healthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate100,
  },
  healthLabel: { ...Typography.body, color: Colors.slate700 },
  healthVal: { ...Typography.cardTitle, color: Colors.emerald800 },
  activityList: { gap: Spacing.md },
  activityItem: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate100,
    paddingBottom: Spacing.sm,
  },
  actIcon: {
    width: 30,
    height: 30,
    borderRadius: Radius.pill,
    backgroundColor: Colors.emerald50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actBody: { flex: 1 },
  actTitle: { ...Typography.caption, color: Colors.slate900, fontWeight: '600' },
  actMeta: { ...Typography.micro, color: Colors.slate500, marginTop: 2 },
  noticeCard: {
    backgroundColor: Colors.gold100,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.gold200,
    padding: Spacing.md,
  },
  noticeText: { ...Typography.caption, color: Colors.slate700, textAlign: 'center' },
});
