import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { StatePreviewBar } from '../components/StatePreviewBar';
import { EmptyState, StateViewContainer } from '../components/StateViews';
import { useApp } from '../store/AppContext';
import { useTrustData } from '../store/TrustDataContext';
import { DataViewState, DonationRecord, FundCategory } from '../types/domain';

const PRESET_AMOUNTS = [500, 1000, 5000, 10000];
const METHODS = ['UPI (Mock)', 'NEFT (Mock)', 'Card (Mock)'];
const CATEGORIES: FundCategory[] = ['ZAKAT', 'SADAQAH', 'EDUCATION', 'MEDICAL', 'RELIEF'];

export const DonationsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { user, language } = useApp();
  const { funds, donations, makeDonation, loading, refreshAll } =
    useTrustData();

  const [viewState, setViewState] = useState<DataViewState>('ready');
  const [historyFilter, setHistoryFilter] = useState<'ALL' | FundCategory>('ALL');
  const [donateOpen, setDonateOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<FundCategory>('ZAKAT');
  const [selectedFundId, setSelectedFundId] = useState(funds[0]?.id ?? 'fund-zakat');
  const [amountText, setAmountText] = useState('1000');
  const [method, setMethod] = useState(METHODS[0]);
  const [anonymous, setAnonymous] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<DonationRecord | null>(null);

  const totals = useMemo(() => {
    const raised = funds.reduce((s, f) => s + f.raisedInr, 0);
    const disbursed = funds.reduce((s, f) => s + f.disbursedInr, 0);
    const recordedTotal = donations.reduce((s, d) => s + d.amountInr, 0);
    return { raised, disbursed, recordedTotal, count: donations.length };
  }, [funds, donations]);

  const filteredDonations = useMemo(() => {
    if (historyFilter === 'ALL') return donations;
    return donations.filter((d) => d.category === historyFilter);
  }, [donations, historyFilter]);

  const handleSelectCategory = (cat: FundCategory) => {
    setSelectedCategory(cat);
    const matchingFund =
      funds.find((f) => f.category === cat) ??
      (cat === 'RELIEF' ? funds.find((f) => f.category === 'SADAQAH') : undefined) ??
      funds[0];
    if (matchingFund) {
      setSelectedFundId(matchingFund.id);
    }
  };

  const handleConfirm = async () => {
    const amount = Number(amountText);
    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError(t('donations.validationError'));
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      const created = await makeDonation({
        fundId: selectedFundId,
        donorName: user?.fullName ?? 'Trust Supporter',
        donorNameTa: user?.fullNameTa ?? 'அறக்கட்டளை ஆதரவாளர்',
        amountInr: Math.round(amount),
        method,
        anonymous,
      });
      setDonateOpen(false);
      if (created) {
        setReceipt(created);
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t('donations.validationError'));
    } finally {
      setSubmitting(false);
    }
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
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.title}>{t('donations.title')}</Text>
          <Text style={styles.subtitle}>{t('donations.subtitle')}</Text>
        </View>
        <Pressable
          onPress={() => setDonateOpen(true)}
          style={({ pressed }) => [styles.donateBtn, pressed && styles.pressed]}
        >
          <Ionicons name="heart" size={16} color={Colors.white} />
          <Text style={styles.donateBtnText}>{t('donations.donateNow')}</Text>
        </Pressable>
      </View>

      <StatePreviewBar value={viewState} onChange={setViewState} />

      <StateViewContainer
        state={viewState}
        onRetry={() => setViewState('ready')}
      >
        {/* Total Donations Hero Card */}
        <View style={styles.totalHero}>
          <View>
            <Text style={styles.totalHeroLabel}>{t('donations.totalDonations')}</Text>
            <Text style={styles.totalHeroValue}>
              ₹{totals.recordedTotal.toLocaleString('en-IN')}
            </Text>
            <Text style={styles.totalHeroSub}>
              {t('donations.donationCount', { count: totals.count })}
            </Text>
          </View>
          <View style={styles.totalHeroIcon}>
            <Ionicons name="heart-circle" size={40} color={Colors.gold200} />
          </View>
        </View>

        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>{t('donations.totalRaised')}</Text>
            <Text style={styles.kpiValue}>
              ₹{totals.raised.toLocaleString('en-IN')}
            </Text>
          </View>
          <View style={[styles.kpiCard, styles.kpiGold]}>
            <Text style={styles.kpiLabel}>{t('donations.totalDisbursed')}</Text>
            <Text style={[styles.kpiValue, styles.kpiGoldValue]}>
              ₹{totals.disbursed.toLocaleString('en-IN')}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>{t('donations.fundPools')}</Text>
        <View style={styles.list}>
          {funds.map((fund) => {
            const pct = Math.min(
              100,
              Math.round((fund.raisedInr / fund.targetInr) * 100)
            );
            return (
              <View key={fund.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.catBadge}>
                    <Text style={styles.catText}>
                      {t(`donations.cat${fund.category}`)}
                    </Text>
                  </View>
                  <Text style={styles.pctText}>{pct}%</Text>
                </View>
                <Text style={styles.fundTitle}>
                  {language === 'ta' ? fund.titleTa : fund.titleEn}
                </Text>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${pct}%` }]} />
                </View>
                <View style={styles.fundFooter}>
                  <Text style={styles.metaText}>
                    {t('donations.raisedOf', {
                      raised: fund.raisedInr.toLocaleString('en-IN'),
                      target: fund.targetInr.toLocaleString('en-IN'),
                    })}
                  </Text>
                  <Text style={styles.helpedText}>
                    {t('donations.beneficiariesHelped', {
                      count: fund.beneficiariesCount,
                    })}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>{t('donations.recentDonations')}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {(['ALL', ...CATEGORIES] as const).map((cat) => {
            const active = historyFilter === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setHistoryFilter(cat)}
                style={[styles.filterPill, active && styles.filterPillActive]}
              >
                <Text
                  style={[
                    styles.filterText,
                    active && styles.filterTextActive,
                  ]}
                >
                  {t(`donations.cat${cat}`)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {filteredDonations.length === 0 ? (
          <EmptyState icon="heart-outline" />
        ) : (
          <View style={styles.list}>
            {filteredDonations.map((don) => (
              <Pressable
                key={don.id}
                onPress={() => setReceipt(don)}
                style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              >
                <View style={styles.donRow}>
                  <View style={styles.donInfo}>
                    <View style={styles.donHeaderLine}>
                      <Text style={styles.donName}>
                        {don.anonymous
                          ? t('donations.anonymousDonor')
                          : language === 'ta'
                          ? don.donorNameTa
                          : don.donorName}
                      </Text>
                      <View style={styles.smallCat}>
                        <Text style={styles.smallCatText}>
                          {t(`donations.cat${don.category}`)}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.donFund}>
                      {language === 'ta' ? don.fundTitleTa : don.fundTitleEn}
                    </Text>
                    <Text style={styles.donMeta}>
                      {don.receiptNo} • {don.date} • {don.method}
                    </Text>
                  </View>
                  <Text style={styles.donAmount}>
                    ₹{don.amountInr.toLocaleString('en-IN')}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </StateViewContainer>

      {/* Record Donation Modal */}
      <Modal
        visible={donateOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setDonateOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScrollWrap}>
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('donations.modalTitle')}</Text>
                <Pressable onPress={() => setDonateOpen(false)}>
                  <Ionicons name="close" size={24} color={Colors.slate700} />
                </Pressable>
              </View>

              {formError ? (
                <Text style={styles.formError}>{formError}</Text>
              ) : null}

              <Text style={styles.inputLabel}>{t('donations.categoryLabel')}</Text>
              <View style={styles.chipRow}>
                {CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat}
                    onPress={() => handleSelectCategory(cat)}
                    style={[
                      styles.choiceChip,
                      selectedCategory === cat && styles.choiceChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.choiceChipText,
                        selectedCategory === cat && styles.choiceChipTextActive,
                      ]}
                    >
                      {t(`donations.cat${cat}`)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.inputLabel}>{t('donations.selectFund')}</Text>
              <View style={styles.fundChoices}>
                {funds.map((f) => {
                  const active = selectedFundId === f.id;
                  return (
                    <Pressable
                      key={f.id}
                      onPress={() => {
                        setSelectedFundId(f.id);
                        setSelectedCategory(f.category);
                      }}
                      style={[
                        styles.fundChoice,
                        active && styles.fundChoiceActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.fundChoiceText,
                          active && styles.fundChoiceTextActive,
                        ]}
                      >
                        {language === 'ta' ? f.titleTa : f.titleEn}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.inputLabel}>{t('donations.amountLabel')}</Text>
              <View style={styles.chipRow}>
                {PRESET_AMOUNTS.map((amt) => (
                  <Pressable
                    key={amt}
                    onPress={() => setAmountText(String(amt))}
                    style={[
                      styles.choiceChip,
                      amountText === String(amt) && styles.choiceChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.choiceChipText,
                        amountText === String(amt) &&
                          styles.choiceChipTextActive,
                      ]}
                    >
                      ₹{amt.toLocaleString('en-IN')}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <TextInput
                value={amountText}
                onChangeText={setAmountText}
                keyboardType="numeric"
                style={styles.input}
                placeholder="1000"
              />

              <Text style={styles.inputLabel}>{t('donations.methodLabel')}</Text>
              <View style={styles.chipRow}>
                {METHODS.map((m) => (
                  <Pressable
                    key={m}
                    onPress={() => setMethod(m)}
                    style={[
                      styles.choiceChip,
                      method === m && styles.choiceChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.choiceChipText,
                        method === m && styles.choiceChipTextActive,
                      ]}
                    >
                      {m}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>
                  {t('donations.anonymousToggle')}
                </Text>
                <Switch
                  value={anonymous}
                  onValueChange={setAnonymous}
                  trackColor={{ false: Colors.slate300, true: Colors.emerald600 }}
                />
              </View>

              <Text style={styles.protoDisclaimer}>
                {t('subscriptions.prototypePayNote')}
              </Text>

              <Pressable
                onPress={handleConfirm}
                disabled={submitting}
                style={[
                  styles.confirmBtn,
                  { flexDirection: 'row', gap: 8, justifyContent: 'center' },
                  submitting && { opacity: 0.72 },
                ]}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color={Colors.white} />
                ) : null}
                <Text style={styles.confirmBtnText}>
                  {t('donations.confirmDonate')}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Sample Receipt Modal */}
      <Modal
        visible={Boolean(receipt)}
        transparent
        animationType="fade"
        onRequestClose={() => setReceipt(null)}
      >
        <View style={styles.receiptBackdrop}>
          <View style={styles.receiptCard}>
            {receipt ? (
              <>
                <View style={styles.receiptIcon}>
                  <Ionicons
                    name="checkmark-circle"
                    size={40}
                    color={Colors.success}
                  />
                </View>
                <Text style={styles.receiptTitle}>
                  {t('donations.receiptTitle')}
                </Text>

                <View style={styles.receiptRows}>
                  <View style={styles.receiptRow}>
                    <Text style={styles.rLabel}>
                      {t('subscriptions.receiptNo')}
                    </Text>
                    <Text style={styles.rVal}>{receipt.receiptNo}</Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.rLabel}>{t('donations.donorLabel')}</Text>
                    <Text style={styles.rVal}>
                      {receipt.anonymous
                        ? t('donations.anonymousDonor')
                        : language === 'ta'
                        ? receipt.donorNameTa
                        : receipt.donorName}
                    </Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.rLabel}>
                      {t('donations.categoryLabel')}
                    </Text>
                    <Text style={styles.rVal}>
                      {t(`donations.cat${receipt.category}`)}
                    </Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.rLabel}>{t('donations.selectFund')}</Text>
                    <Text style={styles.rVal}>
                      {language === 'ta'
                        ? receipt.fundTitleTa
                        : receipt.fundTitleEn}
                    </Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.rLabel}>{t('subscriptions.amount')}</Text>
                    <Text style={styles.rVal}>
                      ₹{receipt.amountInr.toLocaleString('en-IN')}
                    </Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.rLabel}>{t('subscriptions.paidOn')}</Text>
                    <Text style={styles.rVal}>{receipt.date}</Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.rLabel}>{t('subscriptions.method')}</Text>
                    <Text style={styles.rVal}>{receipt.method}</Text>
                  </View>
                </View>

                <Text style={styles.protoDisclaimer}>
                  {t('subscriptions.prototypePayNote')}
                </Text>

                <Pressable
                  onPress={() => setReceipt(null)}
                  style={styles.confirmBtn}
                >
                  <Text style={styles.confirmBtnText}>{t('common.close')}</Text>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  headerText: { flex: 1 },
  title: { ...Typography.screenTitle, color: Colors.slate900 },
  subtitle: { ...Typography.body, color: Colors.slate500, marginTop: 2 },
  donateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.emerald700,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.pill,
  },
  donateBtnText: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
  totalHero: {
    backgroundColor: Colors.emerald800,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.gold500,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  totalHeroLabel: { ...Typography.micro, color: Colors.gold200, textTransform: 'uppercase' },
  totalHeroValue: { ...Typography.heroTitle, color: Colors.white, marginTop: 2 },
  totalHeroSub: { ...Typography.caption, color: 'rgba(255,255,255,0.82)', marginTop: 2 },
  totalHeroIcon: {
    width: 56,
    height: 56,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  kpiValue: { ...Typography.screenTitle, color: Colors.emerald800, marginTop: 4 },
  kpiGoldValue: { color: Colors.gold600 },
  sectionTitle: {
    ...Typography.sectionTitle,
    color: Colors.slate900,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  filterRow: { gap: Spacing.sm, paddingBottom: Spacing.md },
  filterPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.slate200,
  },
  filterPillActive: { backgroundColor: Colors.emerald700, borderColor: Colors.emerald700 },
  filterText: { ...Typography.caption, color: Colors.slate700 },
  filterTextActive: { color: Colors.white, fontWeight: '700' },
  list: { gap: Spacing.md, marginBottom: Spacing.lg },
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
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  catBadge: {
    backgroundColor: Colors.emerald100,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  catText: { ...Typography.micro, color: Colors.emerald800 },
  pctText: { ...Typography.cardTitle, color: Colors.emerald700 },
  fundTitle: { ...Typography.cardTitle, color: Colors.slate900, marginBottom: Spacing.sm },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.slate100,
    borderRadius: Radius.pill,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.emerald600,
    borderRadius: Radius.pill,
  },
  fundFooter: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.sm },
  metaText: { ...Typography.caption, color: Colors.slate700 },
  helpedText: { ...Typography.micro, color: Colors.gold600 },
  donRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
  },
  donInfo: { flex: 1 },
  donHeaderLine: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, flexWrap: 'wrap' },
  donName: { ...Typography.cardTitle, color: Colors.slate900 },
  smallCat: {
    backgroundColor: Colors.gold100,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.pill,
  },
  smallCatText: { ...Typography.micro, color: Colors.gold600 },
  donFund: { ...Typography.caption, color: Colors.slate700, marginTop: 2 },
  donMeta: { ...Typography.micro, color: Colors.slate500, marginTop: 2 },
  donAmount: { ...Typography.sectionTitle, color: Colors.emerald800 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 28, 24, 0.5)',
    justifyContent: 'flex-end',
  },
  modalScrollWrap: { flexGrow: 1, justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: { ...Typography.screenTitle, color: Colors.slate900, flex: 1 },
  formError: {
    ...Typography.caption,
    color: Colors.danger,
    backgroundColor: Colors.dangerBg,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    marginBottom: Spacing.sm,
  },
  inputLabel: {
    ...Typography.caption,
    color: Colors.slate700,
    fontWeight: '700',
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  fundChoices: { gap: Spacing.xs },
  fundChoice: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.slate200,
    backgroundColor: Colors.ivory,
  },
  fundChoiceActive: { borderColor: Colors.emerald700, backgroundColor: Colors.emerald50 },
  fundChoiceText: { ...Typography.caption, color: Colors.slate700 },
  fundChoiceTextActive: { color: Colors.emerald800, fontWeight: '700' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.sm },
  choiceChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 3,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.slate200,
    backgroundColor: Colors.slate100,
  },
  choiceChipActive: { backgroundColor: Colors.emerald700, borderColor: Colors.emerald700 },
  choiceChipText: { ...Typography.caption, color: Colors.slate700 },
  choiceChipTextActive: { color: Colors.white, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderColor: Colors.slate200,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    backgroundColor: Colors.ivory,
    ...Typography.body,
    color: Colors.slate900,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  switchLabel: { ...Typography.body, color: Colors.slate700 },
  confirmBtn: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md + 2,
    alignItems: 'center',
  },
  confirmBtnText: { ...Typography.cardTitle, color: Colors.white },
  receiptBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 28, 24, 0.55)',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  receiptCard: { backgroundColor: Colors.white, borderRadius: Radius.xl, padding: Spacing.xl },
  receiptIcon: { alignItems: 'center', marginBottom: Spacing.sm },
  receiptTitle: {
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
  rVal: {
    ...Typography.caption,
    color: Colors.slate900,
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'right',
  },
  protoDisclaimer: {
    ...Typography.micro,
    color: Colors.gold600,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  pressed: { opacity: 0.88 },
});
