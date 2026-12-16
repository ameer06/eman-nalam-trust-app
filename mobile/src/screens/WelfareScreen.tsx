import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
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
import {
  DataViewState,
  WelfareApplication,
  WelfareCategory,
  WelfareStatus,
} from '../types/domain';

type FilterTab = 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED';

const CATEGORIES: WelfareCategory[] = [
  'EDUCATION',
  'MEDICAL',
  'FINANCIAL',
  'EMERGENCY',
  'OTHER',
];

const STATUS_STYLE: Record<WelfareStatus, { bg: string; text: string }> = {
  PENDING: { bg: Colors.warningBg, text: Colors.warning },
  UNDER_REVIEW: { bg: Colors.infoBg, text: Colors.info },
  APPROVED: { bg: Colors.emerald100, text: Colors.emerald800 },
  REJECTED: { bg: Colors.dangerBg, text: Colors.danger },
  DISBURSED: { bg: Colors.successBg, text: Colors.success },
};

export const WelfareScreen: React.FC = () => {
  const { t } = useTranslation();
  const { user, language } = useApp();
  const {
    welfareApplications,
    submitWelfareApplication,
    updateWelfareStatus,
    loading,
    refreshAll,
  } = useTrustData();
  const [submitting, setSubmitting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<WelfareStatus | null>(null);

  const isAdmin = user?.role === 'ADMIN';
  const isBeneficiary = user?.role === 'BENEFICIARY';
  const hasAccess = isAdmin || isBeneficiary;

  const [viewState, setViewState] = useState<DataViewState>('ready');
  const [filter, setFilter] = useState<FilterTab>('ALL');
  const [selectedApp, setSelectedApp] = useState<WelfareApplication | null>(null);
  const [applyOpen, setApplyOpen] = useState(false);

  // Admin review remarks state
  const [remarksDraft, setRemarksDraft] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Application form state
  const [category, setCategory] = useState<WelfareCategory>('EDUCATION');
  const [titleEn, setTitleEn] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [amountText, setAmountText] = useState('');
  const [city, setCity] = useState(user?.city ?? '');
  const [formError, setFormError] = useState<string | null>(null);

  // Protect sensitive beneficiary records: Beneficiaries only see their own applications; Admin sees all
  const scopedApplications = useMemo(() => {
    if (!hasAccess) return [];
    if (isAdmin) return welfareApplications;
    return welfareApplications.filter(
      (app) =>
        app.applicantId === user?.id ||
        app.applicantName.toLowerCase() === user?.fullName.toLowerCase()
    );
  }, [hasAccess, isAdmin, welfareApplications, user?.id, user?.fullName]);

  const filtered = useMemo(() => {
    return scopedApplications.filter((app) => {
      if (filter === 'ALL') return true;
      if (filter === 'PENDING') {
        return app.status === 'PENDING' || app.status === 'UNDER_REVIEW';
      }
      if (filter === 'REJECTED') {
        return app.status === 'REJECTED';
      }
      return app.status === 'APPROVED' || app.status === 'DISBURSED';
    });
  }, [scopedApplications, filter]);

  const handleSubmit = async () => {
    const amount = Number(amountText);
    if (
      !titleEn.trim() ||
      !descriptionEn.trim() ||
      !city.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setFormError(t('welfare.validationError'));
      return;
    }

    setSubmitting(true);
    try {
      await submitWelfareApplication({
        applicantId: user?.id,
        applicantName: user?.fullName ?? 'Beneficiary Applicant',
        applicantNameTa: user?.fullNameTa ?? 'நலத்திட்ட விண்ணப்பதாரர்',
        category,
        titleEn,
        descriptionEn,
        requestedInr: Math.round(amount),
        city,
      });

      setTitleEn('');
      setDescriptionEn('');
      setAmountText('');
      setFormError(null);
      setApplyOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : t('welfare.validationError')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openDetailModal = (app: WelfareApplication) => {
    setRemarksDraft(app.reviewerNoteEn ?? '');
    setReviewError(null);
    setSelectedApp(app);
  };

  const handleStatusChange = async (status: WelfareStatus) => {
    if (!selectedApp || !isAdmin) return;
    if (status === 'REJECTED' && !remarksDraft.trim()) {
      setReviewError(t('welfare.remarksRequiredReject'));
      return;
    }
    setReviewError(null);

    const defaultNote =
      status === 'UNDER_REVIEW'
        ? 'Application moved to chapter review.'
        : status === 'APPROVED'
        ? 'Approved by Trust Administrator.'
        : status === 'DISBURSED'
        ? 'Welfare aid disbursed.'
        : 'Application rejected.';

    const note = remarksDraft.trim() || defaultNote;
    const actor = user?.fullName ?? 'Trust Administrator';
    setUpdatingStatus(status);
    try {
      await updateWelfareStatus(selectedApp.id, status, note, actor);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Status update failed');
      return;
    } finally {
      setUpdatingStatus(null);
    }

    const existingHistory = selectedApp.history ?? [
      {
        status: 'PENDING' as WelfareStatus,
        date: selectedApp.submittedDate,
        noteEn: 'Application submitted.',
        noteTa: 'விண்ணப்பம் சமர்ப்பிக்கப்பட்டது.',
        actor: selectedApp.applicantName,
      },
    ];

    setSelectedApp({
      ...selectedApp,
      status,
      approvedInr:
        status === 'APPROVED' || status === 'DISBURSED'
          ? selectedApp.approvedInr ?? selectedApp.requestedInr
          : status === 'REJECTED'
          ? undefined
          : selectedApp.approvedInr,
      reviewerNoteEn: note,
      reviewerNoteTa: note,
      history: [
        ...existingHistory,
        {
          status,
          date: '2026-12-12',
          noteEn: note,
          noteTa: note,
          actor,
        },
      ],
    });
  };

  if (!hasAccess) {
    return (
      <View style={styles.blockedContainer}>
        <EmptyState
          icon="lock-closed-outline"
          title={t('guard.restrictedTitle')}
          subtitle={t('welfare.privacyBlocked')}
        />
      </View>
    );
  }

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
          <Text style={styles.title}>{t('welfare.title')}</Text>
          <Text style={styles.subtitle}>{t('welfare.subtitle')}</Text>
        </View>
        <Pressable
          onPress={() => setApplyOpen(true)}
          style={({ pressed }) => [styles.applyBtn, pressed && styles.pressed]}
        >
          <Ionicons name="add-circle-outline" size={16} color={Colors.white} />
          <Text style={styles.applyBtnText}>{t('welfare.applyBtn')}</Text>
        </Pressable>
      </View>

      {isBeneficiary ? (
        <View style={styles.privacyBanner}>
          <Ionicons name="shield-checkmark" size={16} color={Colors.emerald800} />
          <Text style={styles.privacyText}>{t('welfare.privacyScopeNote')}</Text>
        </View>
      ) : null}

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
              { key: 'ALL', label: t('welfare.filterAll') },
              { key: 'PENDING', label: t('welfare.filterPending') },
              { key: 'APPROVED', label: t('welfare.filterApproved') },
              { key: 'REJECTED', label: t('welfare.filterRejected') },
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
        </ScrollView>

        {filtered.length === 0 ? (
          <EmptyState icon="medkit-outline" />
        ) : (
          <View style={styles.list}>
            {filtered.map((app) => {
              const badge = STATUS_STYLE[app.status];
              return (
                <Pressable
                  key={app.id}
                  onPress={() => openDetailModal(app)}
                  style={({ pressed }) => [styles.card, pressed && styles.pressed]}
                >
                  <View style={styles.cardTop}>
                    <Text style={styles.caseCode}>
                      {app.caseCode} • {t(`welfare.cat${app.category}`)}
                    </Text>
                    <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                      <Text style={[styles.badgeText, { color: badge.text }]}>
                        {t(`welfare.status${app.status}`)}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.caseTitle}>
                    {language === 'ta' ? app.titleTa : app.titleEn}
                  </Text>
                  <Text style={styles.applicant}>
                    {language === 'ta' ? app.applicantNameTa : app.applicantName} •{' '}
                    {language === 'ta' ? app.cityTa : app.city}
                  </Text>

                  <View style={styles.cardBottom}>
                    <Text style={styles.amountText}>
                      {t('welfare.requested')}: ₹
                      {app.requestedInr.toLocaleString('en-IN')}
                    </Text>
                    <Text style={styles.dateText}>{app.submittedDate}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </StateViewContainer>

      {/* Case Detail, History & Admin Review Modal */}
      <Modal
        visible={Boolean(selectedApp)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedApp(null)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScrollWrap}>
            <View style={styles.modalSheet}>
              {selectedApp ? (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>
                      {language === 'ta' ? selectedApp.titleTa : selectedApp.titleEn}
                    </Text>
                    <Pressable onPress={() => setSelectedApp(null)}>
                      <Ionicons name="close" size={24} color={Colors.slate700} />
                    </Pressable>
                  </View>

                  <Text style={styles.detailDesc}>
                    {language === 'ta'
                      ? selectedApp.descriptionTa
                      : selectedApp.descriptionEn}
                  </Text>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>
                      {t('welfare.applicantLabel')}
                    </Text>
                    <Text style={styles.detailValue}>
                      {language === 'ta'
                        ? selectedApp.applicantNameTa
                        : selectedApp.applicantName}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>
                      {t('welfare.categoryLabel')}
                    </Text>
                    <Text style={styles.detailValue}>
                      {t(`welfare.cat${selectedApp.category}`)}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('welfare.requested')}</Text>
                    <Text style={styles.detailValue}>
                      ₹{selectedApp.requestedInr.toLocaleString('en-IN')}
                    </Text>
                  </View>

                  {selectedApp.reviewerNoteEn ? (
                    <View style={styles.noteBox}>
                      <Text style={styles.noteLabel}>
                        {t('welfare.reviewerNote')}
                      </Text>
                      <Text style={styles.noteText}>
                        {language === 'ta'
                          ? selectedApp.reviewerNoteTa
                          : selectedApp.reviewerNoteEn}
                      </Text>
                    </View>
                  ) : null}

                  {/* Application History Timeline */}
                  <Text style={styles.historyHeader}>
                    {t('welfare.historyTitle')}
                  </Text>
                  <View style={styles.historyList}>
                    {(
                      selectedApp.history ?? [
                        {
                          status: selectedApp.status,
                          date: selectedApp.submittedDate,
                          noteEn:
                            selectedApp.reviewerNoteEn ?? 'Application submitted.',
                          noteTa:
                            selectedApp.reviewerNoteTa ??
                            'விண்ணப்பம் சமர்ப்பிக்கப்பட்டது.',
                          actor: selectedApp.applicantName,
                        },
                      ]
                    ).map((entry, idx) => (
                      <View key={`${entry.status}-${idx}`} style={styles.historyItem}>
                        <View style={styles.historyDot} />
                        <View style={styles.historyContent}>
                          <Text style={styles.historyStatus}>
                            {t(`welfare.status${entry.status}`)} • {entry.date}
                          </Text>
                          <Text style={styles.historyNote}>
                            {language === 'ta' ? entry.noteTa : entry.noteEn}
                          </Text>
                          <Text style={styles.historyActor}>{entry.actor}</Text>
                        </View>
                      </View>
                    ))}
                  </View>

                  {isAdmin ? (
                    <View style={styles.adminBox}>
                      <Text style={styles.adminTitle}>
                        {t('welfare.adminActions')}
                      </Text>
                      {reviewError ? (
                        <Text style={styles.formError}>{reviewError}</Text>
                      ) : null}
                      <Text style={styles.inputLabel}>
                        {t('welfare.remarksLabel')}
                      </Text>
                      <TextInput
                        value={remarksDraft}
                        onChangeText={setRemarksDraft}
                        style={styles.input}
                        placeholder={t('welfare.remarksPlaceholder')}
                      />

                      <View style={styles.adminBtnRow}>
                        <Pressable
                          onPress={() => handleStatusChange('UNDER_REVIEW')}
                          disabled={Boolean(updatingStatus)}
                          style={[
                            styles.adminBtn,
                            updatingStatus === 'UNDER_REVIEW' && { opacity: 0.72 },
                          ]}
                        >
                          <Text style={styles.adminBtnText}>
                            {updatingStatus === 'UNDER_REVIEW'
                              ? '...'
                              : t('welfare.markReview')}
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => handleStatusChange('APPROVED')}
                          disabled={Boolean(updatingStatus)}
                          style={[
                            styles.adminBtn,
                            styles.adminBtnPrimary,
                            updatingStatus === 'APPROVED' && { opacity: 0.72 },
                          ]}
                        >
                          <Text style={styles.adminBtnPrimaryText}>
                            {updatingStatus === 'APPROVED'
                              ? '...'
                              : t('welfare.markApprove')}
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => handleStatusChange('REJECTED')}
                          disabled={Boolean(updatingStatus)}
                          style={[
                            styles.adminBtn,
                            styles.adminBtnDanger,
                            updatingStatus === 'REJECTED' && { opacity: 0.72 },
                          ]}
                        >
                          <Text style={styles.adminBtnDangerText}>
                            {updatingStatus === 'REJECTED'
                              ? '...'
                              : t('welfare.markReject')}
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => handleStatusChange('DISBURSED')}
                          disabled={Boolean(updatingStatus)}
                          style={[
                            styles.adminBtn,
                            styles.adminBtnGold,
                            updatingStatus === 'DISBURSED' && { opacity: 0.72 },
                          ]}
                        >
                          <Text style={styles.adminBtnGoldText}>
                            {updatingStatus === 'DISBURSED'
                              ? '...'
                              : t('welfare.markDisbursed')}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : null}

                  <Pressable
                    onPress={() => setSelectedApp(null)}
                    style={styles.closeBtn}
                  >
                    <Text style={styles.closeBtnText}>{t('common.close')}</Text>
                  </Pressable>
                </>
              ) : null}
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* New Application Modal */}
      <Modal
        visible={applyOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setApplyOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScrollWrap}>
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('welfare.newTitle')}</Text>
                <Pressable onPress={() => setApplyOpen(false)}>
                  <Ionicons name="close" size={24} color={Colors.slate700} />
                </Pressable>
              </View>

              {formError ? (
                <Text style={styles.formError}>{formError}</Text>
              ) : null}

              <Text style={styles.inputLabel}>{t('welfare.categoryLabel')}</Text>
              <View style={styles.chipRow}>
                {CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[
                      styles.choiceChip,
                      category === cat && styles.choiceChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.choiceChipText,
                        category === cat && styles.choiceChipTextActive,
                      ]}
                    >
                      {t(`welfare.cat${cat}`)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.inputLabel}>{t('welfare.subjectLabel')}</Text>
              <TextInput
                value={titleEn}
                onChangeText={setTitleEn}
                style={styles.input}
                placeholder="e.g. School Fee Assistance"
              />

              <Text style={styles.inputLabel}>
                {t('welfare.descriptionLabel')}
              </Text>
              <TextInput
                value={descriptionEn}
                onChangeText={setDescriptionEn}
                style={[styles.input, styles.textArea]}
                multiline
                placeholder="Briefly describe the household need..."
              />

              <Text style={styles.inputLabel}>{t('welfare.amountLabel')}</Text>
              <TextInput
                value={amountText}
                onChangeText={setAmountText}
                keyboardType="numeric"
                style={styles.input}
                placeholder="10000"
              />

              <Text style={styles.inputLabel}>{t('welfare.cityLabel')}</Text>
              <TextInput
                value={city}
                onChangeText={setCity}
                style={styles.input}
                placeholder="Coimbatore"
              />

              <Pressable
                onPress={handleSubmit}
                disabled={submitting}
                style={[
                  styles.submitBtn,
                  { flexDirection: 'row', gap: 8, justifyContent: 'center' },
                  submitting && { opacity: 0.72 },
                ]}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color={Colors.white} />
                ) : null}
                <Text style={styles.submitBtnText}>{t('welfare.submitBtn')}</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.ivory },
  content: { padding: Spacing.xl, paddingBottom: Spacing.xxxl },
  blockedContainer: { flex: 1, backgroundColor: Colors.ivory, justifyContent: 'center', padding: Spacing.xl },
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
  applyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.emerald700,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.pill,
  },
  applyBtnText: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
  privacyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs + 2,
    backgroundColor: Colors.emerald100,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  privacyText: { ...Typography.caption, color: Colors.emerald800, flex: 1, fontWeight: '600' },
  filterRow: { gap: Spacing.sm, paddingBottom: Spacing.lg },
  filterPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 3,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.slate200,
  },
  filterPillActive: {
    backgroundColor: Colors.emerald700,
    borderColor: Colors.emerald700,
  },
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
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  caseCode: { ...Typography.micro, color: Colors.emerald800 },
  badge: { paddingHorizontal: Spacing.sm + 2, paddingVertical: Spacing.xs, borderRadius: Radius.pill },
  badgeText: { ...Typography.micro },
  caseTitle: { ...Typography.cardTitle, color: Colors.slate900 },
  applicant: { ...Typography.caption, color: Colors.slate500, marginTop: 3 },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.slate100,
  },
  amountText: { ...Typography.caption, color: Colors.emerald800, fontWeight: '700' },
  dateText: { ...Typography.micro, color: Colors.slate500 },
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
  detailDesc: { ...Typography.body, color: Colors.slate700, marginBottom: Spacing.md },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate100,
  },
  detailLabel: { ...Typography.caption, color: Colors.slate500 },
  detailValue: { ...Typography.cardTitle, color: Colors.slate900 },
  noteBox: {
    backgroundColor: Colors.gold100,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  noteLabel: { ...Typography.micro, color: Colors.gold600, marginBottom: 2 },
  noteText: { ...Typography.caption, color: Colors.slate700 },
  historyHeader: {
    ...Typography.cardTitle,
    color: Colors.slate900,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  historyList: { gap: Spacing.sm },
  historyItem: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-start' },
  historyDot: {
    width: 9,
    height: 9,
    borderRadius: Radius.pill,
    backgroundColor: Colors.emerald700,
    marginTop: 5,
  },
  historyContent: { flex: 1 },
  historyStatus: { ...Typography.caption, color: Colors.emerald800, fontWeight: '700' },
  historyNote: { ...Typography.caption, color: Colors.slate700, marginTop: 1 },
  historyActor: { ...Typography.micro, color: Colors.slate500, marginTop: 1 },
  adminBox: { marginTop: Spacing.lg },
  adminTitle: { ...Typography.cardTitle, color: Colors.slate900, marginBottom: Spacing.xs },
  adminBtnRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.md },
  adminBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
    backgroundColor: Colors.infoBg,
  },
  adminBtnText: { ...Typography.caption, color: Colors.info, fontWeight: '700' },
  adminBtnPrimary: { backgroundColor: Colors.emerald700 },
  adminBtnPrimaryText: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
  adminBtnDanger: { backgroundColor: Colors.dangerBg },
  adminBtnDangerText: { ...Typography.caption, color: Colors.danger, fontWeight: '700' },
  adminBtnGold: { backgroundColor: Colors.gold100, borderWidth: 1, borderColor: Colors.gold500 },
  adminBtnGoldText: { ...Typography.caption, color: Colors.gold600, fontWeight: '700' },
  closeBtn: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.slate100,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  closeBtnText: { ...Typography.cardTitle, color: Colors.slate700 },
  formError: {
    ...Typography.caption,
    color: Colors.danger,
    backgroundColor: Colors.dangerBg,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  inputLabel: {
    ...Typography.caption,
    color: Colors.slate700,
    fontWeight: '700',
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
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
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  submitBtn: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md + 2,
    alignItems: 'center',
  },
  submitBtnText: { ...Typography.cardTitle, color: Colors.white },
  pressed: { opacity: 0.88 },
});
