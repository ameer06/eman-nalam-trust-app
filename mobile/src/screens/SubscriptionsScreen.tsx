import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { EmptyState, StateViewContainer } from '../components/StateViews';
import { StatePreviewBar } from '../components/StatePreviewBar';
import { useApp } from '../store/AppContext';
import { useTrustData } from '../store/TrustDataContext';
import {
  DataViewState,
  SubscriptionInvoice,
  SubscriptionPlan,
  SubscriptionStatus,
} from '../types/domain';

type FilterTab = 'ALL' | 'DUE' | 'PAID';

export const SubscriptionsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { user, language } = useApp();
  const {
    subscriptionPlans,
    subscriptions,
    subscribeToPlan,
    sendSubscriptionReminder,
    paySubscription,
    loading,
    refreshAll,
  } = useTrustData();

  const [viewState, setViewState] = useState<DataViewState>('ready');
  const [filter, setFilter] = useState<FilterTab>('ALL');
  const [payingId, setPayingId] = useState<string | null>(null);
  const [receiptInvoice, setReceiptInvoice] =
    useState<SubscriptionInvoice | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const totals = useMemo(() => {
    const paidList = subscriptions.filter((s) => s.status === 'PAID');
    const pendingList = subscriptions.filter((s) => s.status !== 'PAID');
    const paid = paidList.reduce((acc, s) => acc + s.amountInr, 0);
    const pending = pendingList.reduce((acc, s) => acc + s.amountInr, 0);
    return {
      paid,
      pending,
      paidCount: paidList.length,
      pendingCount: pendingList.length,
    };
  }, [subscriptions]);

  const filtered = useMemo(() => {
    return subscriptions.filter((s) => {
      if (filter === 'ALL') return true;
      if (filter === 'PAID') return s.status === 'PAID';
      return s.status === 'DUE' || s.status === 'OVERDUE';
    });
  }, [subscriptions, filter]);

  const showNotice = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(null), 3500);
  };

  const handlePayNow = async (invoice: SubscriptionInvoice) => {
    setPayingId(invoice.id);
    try {
      const updated = await paySubscription(invoice.id, 'UPI');
      if (updated) {
        setReceiptInvoice(updated);
      }
    } finally {
      setPayingId(null);
    }
  };

  const handleSelectPlan = async (plan: SubscriptionPlan) => {
    try {
      await subscribeToPlan(
        plan,
        user?.membershipCode ?? 'EM-MEM-104',
        user?.fullName ?? 'Mohamed Yusuf',
        user?.fullNameTa ?? 'முகமது யூசுப்'
      );
      showNotice(
        t('subscriptions.planAdded', {
          plan: language === 'ta' ? plan.titleTa : plan.titleEn,
        })
      );
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Unable to add invoice');
    }
  };

  const handleSendReminder = (inv: SubscriptionInvoice) => {
    sendSubscriptionReminder(inv);
    showNotice(t('subscriptions.reminderSent'));
  };

  const badgeStyle = (status: SubscriptionStatus) => {
    if (status === 'PAID') return { bg: Colors.successBg, text: Colors.success };
    if (status === 'OVERDUE') return { bg: Colors.dangerBg, text: Colors.danger };
    return { bg: Colors.warningBg, text: Colors.warning };
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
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
      <Text style={styles.title}>{t('subscriptions.title')}</Text>
      <Text style={styles.subtitle}>{t('subscriptions.subtitle')}</Text>

      {bannerMessage ? (
        <View style={styles.toastBanner}>
          <Ionicons name="notifications" size={17} color={Colors.success} />
          <Text style={styles.toastText}>{bannerMessage}</Text>
        </View>
      ) : null}

      <StatePreviewBar value={viewState} onChange={setViewState} />

      <StateViewContainer
        state={viewState}
        onRetry={() => setViewState('ready')}
      >
        {/* Payment Status & Reminder Banner */}
        <View
          style={[
            styles.statusBanner,
            totals.pendingCount === 0 && styles.statusBannerOk,
          ]}
        >
          <Ionicons
            name={
              totals.pendingCount > 0 ? 'alarm-outline' : 'checkmark-circle'
            }
            size={20}
            color={totals.pendingCount > 0 ? Colors.warning : Colors.success}
          />
          <Text
            style={[
              styles.statusBannerText,
              totals.pendingCount === 0 && { color: Colors.success },
            ]}
          >
            {totals.pendingCount > 0
              ? t('subscriptions.reminderBanner', { count: totals.pendingCount })
              : t('subscriptions.allClearBanner')}
          </Text>
        </View>

        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>{t('subscriptions.totalPaid')}</Text>
            <Text style={styles.kpiValue}>
              ₹{totals.paid.toLocaleString('en-IN')}
            </Text>
          </View>
          <View style={[styles.kpiCard, styles.kpiGold]}>
            <Text style={styles.kpiLabel}>
              {t('subscriptions.pendingAmount')}
            </Text>
            <Text style={[styles.kpiValue, styles.kpiGoldValue]}>
              ₹{totals.pending.toLocaleString('en-IN')}
            </Text>
          </View>
        </View>

        {/* Membership Subscription Plans */}
        <Text style={styles.sectionTitle}>{t('subscriptions.plansTitle')}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.plansRow}
        >
          {subscriptionPlans.map((plan) => (
            <View key={plan.id} style={styles.planCard}>
              <Text style={styles.planCycle}>
                {language === 'ta' ? plan.cycleTa : plan.cycleEn}
              </Text>
              <Text style={styles.planTitle}>
                {language === 'ta' ? plan.titleTa : plan.titleEn}
              </Text>
              <Text style={styles.planPrice}>
                ₹{plan.amountInr.toLocaleString('en-IN')}
              </Text>
              <Text style={styles.planBenefits}>
                {language === 'ta' ? plan.benefitsTa : plan.benefitsEn}
              </Text>
              <Pressable
                onPress={() => handleSelectPlan(plan)}
                style={({ pressed }) => [styles.planBtn, pressed && styles.pressed]}
              >
                <Text style={styles.planBtnText}>
                  {t('subscriptions.selectPlan')}
                </Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>

        {/* Pending & Completed / Payment History */}
        <Text style={styles.sectionTitle}>
          {t('subscriptions.paymentHistoryTitle')}
        </Text>
        <View style={styles.filterRow}>
          {(
            [
              { key: 'ALL', label: t('subscriptions.filterAll') },
              {
                key: 'DUE',
                label: t('subscriptions.pendingCount', {
                  count: totals.pendingCount,
                }),
              },
              {
                key: 'PAID',
                label: t('subscriptions.completedCount', {
                  count: totals.paidCount,
                }),
              },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setFilter(tab.key)}
                style={[styles.filterPill, active && styles.filterPillActive]}
              >
                <Text
                  style={[
                    styles.filterText,
                    active && styles.filterTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {filtered.length === 0 ? (
          <EmptyState icon="card-outline" />
        ) : (
          <View style={styles.list}>
            {filtered.map((inv) => {
              const badge = badgeStyle(inv.status);
              return (
                <View key={inv.id} style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={styles.cardText}>
                      <Text style={styles.period}>
                        {language === 'ta' ? inv.periodTa : inv.periodEn}
                      </Text>
                      <Text style={styles.plan}>
                        {language === 'ta' ? inv.planTa : inv.planEn}
                      </Text>
                      <Text style={styles.memberLine}>
                        {language === 'ta' ? inv.memberNameTa : inv.memberName} •{' '}
                        {inv.memberCode}
                      </Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                      <Text style={[styles.badgeText, { color: badge.text }]}>
                        {t(`subscriptions.status${inv.status}`)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardBottom}>
                    <View>
                      <Text style={styles.amount}>
                        ₹{inv.amountInr.toLocaleString('en-IN')}
                      </Text>
                      <Text style={styles.dueDate}>
                        {inv.status === 'PAID'
                          ? `${t('subscriptions.paidOn')}: ${inv.paidDate}`
                          : `${t('subscriptions.nextDue')}: ${inv.dueDate}`}
                      </Text>
                    </View>

                    {inv.status === 'PAID' ? (
                      <Pressable
                        onPress={() => setReceiptInvoice(inv)}
                        style={({ pressed }) => [
                          styles.receiptBtn,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Ionicons
                          name="document-text-outline"
                          size={15}
                          color={Colors.emerald800}
                        />
                        <Text style={styles.receiptBtnText}>
                          {t('subscriptions.viewReceipt')}
                        </Text>
                      </Pressable>
                    ) : (
                      <View style={styles.pendingActions}>
                        <Pressable
                          onPress={() => handleSendReminder(inv)}
                          style={({ pressed }) => [
                            styles.remindBtn,
                            pressed && styles.pressed,
                          ]}
                        >
                          <Ionicons
                            name="notifications-outline"
                            size={15}
                            color={Colors.gold600}
                          />
                          <Text style={styles.remindBtnText}>
                            {t('subscriptions.sendReminder')}
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => handlePayNow(inv)}
                          disabled={payingId === inv.id}
                          style={({ pressed }) => [
                            styles.payBtn,
                            (pressed || payingId === inv.id) && styles.pressed,
                          ]}
                        >
                          {payingId === inv.id ? (
                            <ActivityIndicator size="small" color={Colors.white} />
                          ) : (
                            <Ionicons name="card" size={15} color={Colors.white} />
                          )}
                          <Text style={styles.payBtnText}>
                            {t('subscriptions.payNow')}
                          </Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <Text style={styles.protoFooter}>
          {t('subscriptions.prototypePayNote')}
        </Text>
      </StateViewContainer>

      <Modal
        visible={Boolean(receiptInvoice)}
        transparent
        animationType="fade"
        onRequestClose={() => setReceiptInvoice(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {receiptInvoice ? (
              <>
                <View style={styles.receiptIcon}>
                  <Ionicons
                    name="checkmark-circle"
                    size={38}
                    color={Colors.success}
                  />
                </View>
                <Text style={styles.modalTitle}>
                  {t('subscriptions.receiptTitle')}
                </Text>

                <View style={styles.receiptRows}>
                  <View style={styles.receiptRow}>
                    <Text style={styles.rLabel}>
                      {t('subscriptions.receiptNo')}
                    </Text>
                    <Text style={styles.rVal}>{receiptInvoice.receiptNo}</Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.rLabel}>{t('digitalId.memberNo')}</Text>
                    <Text style={styles.rVal}>{receiptInvoice.memberCode}</Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.rLabel}>{t('subscriptions.amount')}</Text>
                    <Text style={styles.rVal}>
                      ₹{receiptInvoice.amountInr.toLocaleString('en-IN')}
                    </Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.rLabel}>{t('subscriptions.paidOn')}</Text>
                    <Text style={styles.rVal}>{receiptInvoice.paidDate}</Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.rLabel}>{t('subscriptions.method')}</Text>
                    <Text style={styles.rVal}>
                      {receiptInvoice.paymentMethod}
                    </Text>
                  </View>
                </View>

                <Text style={styles.protoDisclaimer}>
                  {t('subscriptions.prototypePayNote')}
                </Text>

                <Pressable
                  onPress={() => setReceiptInvoice(null)}
                  style={styles.closeBtn}
                >
                  <Text style={styles.closeBtnText}>{t('common.close')}</Text>
                </Pressable>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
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
  toastBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.successBg,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  toastText: { ...Typography.caption, color: Colors.success, flex: 1 },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.warningBg,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  statusBannerOk: { backgroundColor: Colors.successBg },
  statusBannerText: { ...Typography.caption, color: Colors.warning, fontWeight: '700', flex: 1 },
  kpiRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  kpiCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    ...Shadows.card,
  },
  kpiGold: { backgroundColor: Colors.gold100, borderColor: Colors.gold200 },
  kpiLabel: { ...Typography.caption, color: Colors.slate500 },
  kpiValue: { ...Typography.screenTitle, color: Colors.emerald800, marginTop: Spacing.xs },
  kpiGoldValue: { color: Colors.gold600 },
  sectionTitle: {
    ...Typography.sectionTitle,
    color: Colors.slate900,
    marginBottom: Spacing.md,
  },
  plansRow: { gap: Spacing.md, paddingBottom: Spacing.lg },
  planCard: {
    width: 210,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    justifyContent: 'space-between',
    ...Shadows.card,
  },
  planCycle: { ...Typography.micro, color: Colors.gold600, textTransform: 'uppercase' },
  planTitle: { ...Typography.cardTitle, color: Colors.slate900, marginTop: 4 },
  planPrice: { ...Typography.screenTitle, color: Colors.emerald800, marginVertical: Spacing.xs },
  planBenefits: { ...Typography.caption, color: Colors.slate500, marginBottom: Spacing.md },
  planBtn: {
    backgroundColor: Colors.emerald50,
    borderWidth: 1,
    borderColor: Colors.emerald700,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  planBtnText: { ...Typography.caption, color: Colors.emerald800, fontWeight: '700' },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  filterPill: {
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.xs + 3,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.slate200,
  },
  filterPillActive: { backgroundColor: Colors.emerald700, borderColor: Colors.emerald700 },
  filterText: { ...Typography.caption, color: Colors.slate700 },
  filterTextActive: { color: Colors.white, fontWeight: '700' },
  list: { gap: Spacing.md },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    ...Shadows.card,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  cardText: { flex: 1 },
  period: { ...Typography.cardTitle, color: Colors.slate900 },
  plan: { ...Typography.caption, color: Colors.slate700, marginTop: 2 },
  memberLine: { ...Typography.caption, color: Colors.slate500, marginTop: 2 },
  badge: { paddingHorizontal: Spacing.sm + 2, paddingVertical: Spacing.xs, borderRadius: Radius.pill },
  badgeText: { ...Typography.micro },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.slate100,
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  amount: { ...Typography.sectionTitle, color: Colors.emerald800 },
  dueDate: { ...Typography.micro, color: Colors.slate500, marginTop: 2 },
  pendingActions: { flexDirection: 'row', gap: Spacing.xs, flexWrap: 'wrap' },
  remindBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.gold100,
    borderWidth: 1,
    borderColor: Colors.gold500,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.sm + 1,
    borderRadius: Radius.pill,
  },
  remindBtnText: { ...Typography.micro, color: Colors.gold600 },
  payBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.emerald700,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 1,
    borderRadius: Radius.pill,
  },
  payBtnText: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
  receiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.emerald50,
    borderWidth: 1,
    borderColor: Colors.emerald100,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.pill,
  },
  receiptBtnText: { ...Typography.caption, color: Colors.emerald800, fontWeight: '700' },
  protoFooter: {
    ...Typography.micro,
    color: Colors.gold600,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 28, 24, 0.55)',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalCard: { backgroundColor: Colors.white, borderRadius: Radius.xl, padding: Spacing.xl },
  receiptIcon: { alignItems: 'center', marginBottom: Spacing.sm },
  modalTitle: {
    ...Typography.screenTitle,
    color: Colors.slate900,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  receiptRows: {
    gap: Spacing.sm,
    backgroundColor: Colors.ivory,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  receiptRow: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.sm },
  rLabel: { ...Typography.caption, color: Colors.slate500 },
  rVal: { ...Typography.caption, color: Colors.slate900, fontWeight: '700' },
  protoDisclaimer: {
    ...Typography.micro,
    color: Colors.gold600,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  closeBtn: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  closeBtnText: { ...Typography.cardTitle, color: Colors.white },
  pressed: { opacity: 0.88 },
});
