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
  EventStatus,
  EventType,
  TrustEvent,
} from '../types/domain';

type EventFilter = 'ALL' | EventType;

const STATUS_STYLE: Record<EventStatus, { bg: string; text: string }> = {
  UPCOMING: { bg: Colors.successBg, text: Colors.success },
  CLOSED: { bg: Colors.warningBg, text: Colors.warning },
  CANCELLED: { bg: Colors.dangerBg, text: Colors.danger },
};

export const EventsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { user, language } = useApp();
  const {
    events,
    volunteers,
    toggleEventRsvp,
    createEvent,
    updateEvent,
    deleteEvent,
    assignVolunteerToEvent,
    loading,
    refreshAll,
  } = useTrustData();
  const [saving, setSaving] = useState(false);

  const isAdmin = user?.role === 'ADMIN';

  const [viewState, setViewState] = useState<DataViewState>('ready');
  const [filter, setFilter] = useState<EventFilter>('ALL');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);

  // Create / Edit Event Form
  const [type, setType] = useState<EventType>('DRIVE');
  const [titleEn, setTitleEn] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [date, setDate] = useState('');
  const [locationEn, setLocationEn] = useState('');
  const [spotsText, setSpotsText] = useState('50');
  const [formError, setFormError] = useState<string | null>(null);

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) ?? null,
    [events, selectedEventId]
  );

  const filtered = useMemo(() => {
    if (filter === 'ALL') return events;
    return events.filter((e) => e.type === filter);
  }, [events, filter]);

  const handleRsvp = (evt: TrustEvent) => {
    toggleEventRsvp(
      evt.id,
      user
        ? {
            id: user.id,
            name: user.fullName,
            nameTa: user.fullNameTa,
            code: user.membershipCode,
            role: user.role,
            registeredAt: '2026-12-12',
          }
        : undefined
    );
  };

  const openCreateModal = () => {
    setEditingEventId(null);
    setType('DRIVE');
    setTitleEn('');
    setSummaryEn('');
    setDate('');
    setLocationEn('');
    setSpotsText('50');
    setFormError(null);
    setFormMode('create');
  };

  const openEditModal = (evt: TrustEvent) => {
    setEditingEventId(evt.id);
    setType(evt.type);
    setTitleEn(evt.titleEn);
    setSummaryEn(evt.summaryEn);
    setDate(evt.date);
    setLocationEn(evt.locationEn);
    setSpotsText(String(evt.spotsTotal));
    setFormError(null);
    setSelectedEventId(null);
    setFormMode('edit');
  };

  const handleSaveEvent = async () => {
    const spots = Number(spotsText);
    if (
      !titleEn.trim() ||
      !summaryEn.trim() ||
      !date.trim() ||
      !locationEn.trim() ||
      !Number.isFinite(spots) ||
      spots <= 0
    ) {
      setFormError(t('events.validationError'));
      return;
    }

    setSaving(true);
    try {
      if (formMode === 'edit' && editingEventId) {
        await updateEvent(editingEventId, {
          type,
          titleEn,
          summaryEn,
          date,
          locationEn,
          spotsTotal: Math.round(spots),
        });
      } else {
        await createEvent({
          type,
          titleEn,
          summaryEn,
          date,
          locationEn,
          spotsTotal: Math.round(spots),
        });
      }
      setFormMode(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t('events.validationError'));
    } finally {
      setSaving(false);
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
          <Text style={styles.title}>{t('events.title')}</Text>
          <Text style={styles.subtitle}>{t('events.subtitle')}</Text>
        </View>
        {isAdmin ? (
          <Pressable
            onPress={openCreateModal}
            style={({ pressed }) => [styles.createBtn, pressed && styles.pressed]}
          >
            <Ionicons name="add-circle-outline" size={16} color={Colors.white} />
            <Text style={styles.createBtnText}>{t('events.createBtn')}</Text>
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
          {(['ALL', 'DRIVE', 'CAMP', 'CIRCULAR'] as EventFilter[]).map((key) => {
            const active = filter === key;
            return (
              <Pressable
                key={key}
                onPress={() => setFilter(key)}
                style={[styles.filterPill, active && styles.filterPillActive]}
              >
                <Text
                  style={[
                    styles.filterText,
                    active && styles.filterTextActive,
                  ]}
                >
                  {t(`events.filter${key}`)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {filtered.length === 0 ? (
          <EmptyState icon="calendar-outline" />
        ) : (
          <View style={styles.list}>
            {filtered.map((evt) => {
              const pct = Math.min(
                100,
                Math.round((evt.spotsFilled / Math.max(1, evt.spotsTotal)) * 100)
              );
              const badge = STATUS_STYLE[evt.status];
              return (
                <Pressable
                  key={evt.id}
                  onPress={() => setSelectedEventId(evt.id)}
                  style={({ pressed }) => [styles.card, pressed && styles.pressed]}
                >
                  <View style={styles.topRow}>
                    <View style={styles.badgeRow}>
                      <View style={styles.typeBadge}>
                        <Text style={styles.typeText}>{evt.type}</Text>
                      </View>
                      <View style={[styles.typeBadge, { backgroundColor: badge.bg }]}>
                        <Text style={[styles.typeText, { color: badge.text }]}>
                          {t(`events.status${evt.status}`)}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.spotsText}>
                      {t('events.spots', {
                        filled: evt.spotsFilled,
                        total: evt.spotsTotal,
                      })}
                    </Text>
                  </View>

                  <Text style={styles.evtTitle}>
                    {language === 'ta' ? evt.titleTa : evt.titleEn}
                  </Text>
                  <Text style={styles.evtSummary}>
                    {language === 'ta' ? evt.summaryTa : evt.summaryEn}
                  </Text>

                  <View style={styles.metaRow}>
                    <Ionicons
                      name="calendar-outline"
                      size={15}
                      color={Colors.emerald700}
                    />
                    <Text style={styles.metaText}>{evt.date}</Text>
                  </View>
                  <View style={styles.metaRow}>
                    <Ionicons
                      name="location-outline"
                      size={15}
                      color={Colors.emerald700}
                    />
                    <Text style={styles.metaText}>
                      {language === 'ta' ? evt.locationTa : evt.locationEn}
                    </Text>
                  </View>

                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${pct}%` }]} />
                  </View>

                  <View style={styles.cardActions}>
                    <Pressable
                      onPress={() => setSelectedEventId(evt.id)}
                      style={styles.detailsBtn}
                    >
                      <Text style={styles.detailsBtnText}>
                        {t('events.viewDetails')}
                      </Text>
                    </Pressable>
                    {evt.status === 'UPCOMING' ? (
                      <Pressable
                        onPress={() => handleRsvp(evt)}
                        style={({ pressed }) => [
                          styles.rsvpBtn,
                          evt.rsvped && styles.rsvpBtnJoined,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.rsvpText,
                            evt.rsvped && styles.rsvpTextJoined,
                          ]}
                        >
                          {evt.rsvped
                            ? t('events.rsvpJoined')
                            : t('events.rsvpJoin')}
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </StateViewContainer>

      {/* Event Details & Participants Modal */}
      <Modal
        visible={Boolean(selectedEvent)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedEventId(null)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScrollWrap}>
            <View style={styles.modalSheet}>
              {selectedEvent ? (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>
                      {language === 'ta'
                        ? selectedEvent.titleTa
                        : selectedEvent.titleEn}
                    </Text>
                    <Pressable onPress={() => setSelectedEventId(null)}>
                      <Ionicons name="close" size={24} color={Colors.slate700} />
                    </Pressable>
                  </View>

                  <Text style={styles.evtSummary}>
                    {language === 'ta'
                      ? selectedEvent.summaryTa
                      : selectedEvent.summaryEn}
                  </Text>
                  <Text style={styles.metaText}>
                    {selectedEvent.date} •{' '}
                    {language === 'ta'
                      ? selectedEvent.locationTa
                      : selectedEvent.locationEn}
                  </Text>

                  {selectedEvent.status === 'UPCOMING' ? (
                    <Pressable
                      onPress={() => handleRsvp(selectedEvent)}
                      style={[
                        styles.rsvpBtn,
                        { marginTop: Spacing.md },
                        selectedEvent.rsvped && styles.rsvpBtnJoined,
                      ]}
                    >
                      <Text
                        style={[
                          styles.rsvpText,
                          selectedEvent.rsvped && styles.rsvpTextJoined,
                        ]}
                      >
                        {selectedEvent.rsvped
                          ? t('events.rsvpJoined')
                          : t('events.rsvpJoin')}
                      </Text>
                    </Pressable>
                  ) : null}

                  {/* Registered Participants */}
                  <Text style={styles.sectionSubHeader}>
                    {t('events.participantsTitle', {
                      count: selectedEvent.participants.length,
                    })}
                  </Text>
                  {selectedEvent.participants.length === 0 ? (
                    <Text style={styles.emptySmall}>
                      {t('events.noParticipants')}
                    </Text>
                  ) : (
                    <View style={styles.participantList}>
                      {selectedEvent.participants.map((p) => (
                        <View key={p.id} style={styles.participantRow}>
                          <View>
                            <Text style={styles.pName}>
                              {language === 'ta' ? p.nameTa : p.name}
                            </Text>
                            <Text style={styles.pMeta}>
                              {p.code} • {t(`roles.${p.role}`)}
                            </Text>
                          </View>
                          <Text style={styles.pDate}>{p.registeredAt}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Assigned Volunteers */}
                  <Text style={styles.sectionSubHeader}>
                    {t('events.assignedVolunteersTitle', {
                      count: selectedEvent.assignedVolunteerIds.length,
                    })}
                  </Text>
                  <View style={styles.chipRow}>
                    {selectedEvent.assignedVolunteerIds.map((vid) => {
                      const vol = volunteers.find((v) => v.id === vid);
                      if (!vol) return null;
                      return (
                        <View key={vid} style={styles.volChip}>
                          <Ionicons
                            name="hand-left"
                            size={13}
                            color={Colors.emerald800}
                          />
                          <Text style={styles.volChipText}>
                            {language === 'ta' ? vol.fullNameTa : vol.fullName}
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  {isAdmin ? (
                    <View style={styles.adminBox}>
                      <Text style={styles.sectionSubHeader}>
                        {t('events.assignVolunteerLabel')}
                      </Text>
                      <View style={styles.chipRow}>
                        {volunteers.map((v) => {
                          const assigned =
                            selectedEvent.assignedVolunteerIds.includes(v.id);
                          return (
                            <Pressable
                              key={v.id}
                              onPress={() =>
                                assignVolunteerToEvent(v.id, selectedEvent.id)
                              }
                              style={[
                                styles.choiceChip,
                                assigned && styles.choiceChipActive,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.choiceChipText,
                                  assigned && styles.choiceChipTextActive,
                                ]}
                              >
                                {assigned ? '✓ ' : '+ '}
                                {language === 'ta' ? v.fullNameTa : v.fullName}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>

                      <Text style={styles.sectionSubHeader}>
                        {t('events.adminManageTitle')}
                      </Text>
                      <View style={styles.adminBtns}>
                        <Pressable
                          onPress={() => openEditModal(selectedEvent)}
                          style={styles.adminBtn}
                        >
                          <Text style={styles.adminBtnText}>
                            {t('events.editBtn')}
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() =>
                            updateEvent(selectedEvent.id, {
                              status:
                                selectedEvent.status === 'UPCOMING'
                                  ? 'CLOSED'
                                  : 'UPCOMING',
                            })
                          }
                          style={styles.adminBtnGold}
                        >
                          <Text style={styles.adminBtnGoldText}>
                            {selectedEvent.status === 'UPCOMING'
                              ? t('events.closeRegBtn')
                              : t('events.reopenBtn')}
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() =>
                            updateEvent(selectedEvent.id, {
                              status: 'CANCELLED',
                            })
                          }
                          style={styles.adminBtnDanger}
                        >
                          <Text style={styles.adminBtnDangerText}>
                            {t('events.cancelEventBtn')}
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            deleteEvent(selectedEvent.id);
                            setSelectedEventId(null);
                          }}
                          style={styles.adminBtnDanger}
                        >
                          <Text style={styles.adminBtnDangerText}>
                            {t('events.deleteEventBtn')}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : null}

                  <Pressable
                    onPress={() => setSelectedEventId(null)}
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

      {/* Create / Edit Event Modal */}
      <Modal
        visible={Boolean(formMode)}
        transparent
        animationType="slide"
        onRequestClose={() => setFormMode(null)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScrollWrap}>
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {formMode === 'edit'
                    ? t('events.editEventTitle')
                    : t('events.newEventTitle')}
                </Text>
                <Pressable onPress={() => setFormMode(null)}>
                  <Ionicons name="close" size={24} color={Colors.slate700} />
                </Pressable>
              </View>

              {formError ? (
                <Text style={styles.formError}>{formError}</Text>
              ) : null}

              <View style={styles.chipRow}>
                {(['DRIVE', 'CAMP', 'MEETING', 'CIRCULAR'] as EventType[]).map(
                  (tp) => (
                    <Pressable
                      key={tp}
                      onPress={() => setType(tp)}
                      style={[
                        styles.choiceChip,
                        type === tp && styles.choiceChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.choiceChipText,
                          type === tp && styles.choiceChipTextActive,
                        ]}
                      >
                        {tp}
                      </Text>
                    </Pressable>
                  )
                )}
              </View>

              <Text style={styles.inputLabel}>{t('events.eventTitleLabel')}</Text>
              <TextInput
                value={titleEn}
                onChangeText={setTitleEn}
                style={styles.input}
                placeholder="e.g. Winter Blanket Drive"
              />

              <Text style={styles.inputLabel}>
                {t('events.eventSummaryLabel')}
              </Text>
              <TextInput
                value={summaryEn}
                onChangeText={setSummaryEn}
                style={[styles.input, { minHeight: 70, textAlignVertical: 'top' }]}
                multiline
                placeholder="Describe event activities..."
              />

              <Text style={styles.inputLabel}>{t('events.eventDateLabel')}</Text>
              <TextInput
                value={date}
                onChangeText={setDate}
                style={styles.input}
                placeholder="25 Jan 2027 • 09:00 AM"
              />

              <Text style={styles.inputLabel}>
                {t('events.eventLocationLabel')}
              </Text>
              <TextInput
                value={locationEn}
                onChangeText={setLocationEn}
                style={styles.input}
                placeholder="Chennai Central Hall"
              />

              <Text style={styles.inputLabel}>{t('events.eventSpotsLabel')}</Text>
              <TextInput
                value={spotsText}
                onChangeText={setSpotsText}
                keyboardType="numeric"
                style={styles.input}
                placeholder="50"
              />

              <Pressable
                onPress={handleSaveEvent}
                disabled={saving}
                style={[
                  styles.saveBtn,
                  { flexDirection: 'row', gap: 8, justifyContent: 'center' },
                  saving && { opacity: 0.72 },
                ]}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={Colors.white} />
                ) : null}
                <Text style={styles.saveBtnText}>{t('events.saveEventBtn')}</Text>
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
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.emerald700,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.pill,
  },
  createBtnText: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
  filterRow: { gap: Spacing.sm, paddingBottom: Spacing.lg },
  filterPill: {
    paddingHorizontal: Spacing.md,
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
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  badgeRow: { flexDirection: 'row', gap: 6 },
  typeBadge: {
    backgroundColor: Colors.emerald100,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  typeText: { ...Typography.micro, color: Colors.emerald800 },
  spotsText: { ...Typography.micro, color: Colors.gold600 },
  evtTitle: { ...Typography.cardTitle, color: Colors.slate900 },
  evtSummary: {
    ...Typography.body,
    color: Colors.slate500,
    marginTop: 4,
    marginBottom: Spacing.sm,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs + 2, marginTop: 4 },
  metaText: { ...Typography.caption, color: Colors.slate700 },
  progressTrack: {
    height: 6,
    backgroundColor: Colors.slate100,
    borderRadius: Radius.pill,
    overflow: 'hidden',
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  progressFill: { height: '100%', backgroundColor: Colors.gold500, borderRadius: Radius.pill },
  cardActions: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  detailsBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.lg,
    backgroundColor: Colors.slate100,
  },
  detailsBtnText: { ...Typography.caption, color: Colors.slate700, fontWeight: '700' },
  rsvpBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.emerald700,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.lg,
  },
  rsvpBtnJoined: {
    backgroundColor: Colors.emerald50,
    borderWidth: 1.5,
    borderColor: Colors.emerald700,
  },
  rsvpText: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
  rsvpTextJoined: { color: Colors.emerald800 },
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
    marginBottom: Spacing.sm,
  },
  modalTitle: { ...Typography.screenTitle, color: Colors.slate900, flex: 1 },
  sectionSubHeader: {
    ...Typography.cardTitle,
    color: Colors.slate900,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  emptySmall: { ...Typography.caption, color: Colors.slate500 },
  participantList: { gap: Spacing.xs },
  participantRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs + 2,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate100,
  },
  pName: { ...Typography.caption, color: Colors.slate900, fontWeight: '700' },
  pMeta: { ...Typography.micro, color: Colors.slate500 },
  pDate: { ...Typography.micro, color: Colors.emerald700 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs + 2 },
  volChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.emerald100,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 1,
    borderRadius: Radius.pill,
  },
  volChipText: { ...Typography.micro, color: Colors.emerald800 },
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
  adminBox: { marginTop: Spacing.sm },
  adminBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  adminBtn: {
    backgroundColor: Colors.emerald50,
    borderWidth: 1,
    borderColor: Colors.emerald700,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
  },
  adminBtnText: { ...Typography.caption, color: Colors.emerald800, fontWeight: '700' },
  adminBtnGold: {
    backgroundColor: Colors.gold100,
    borderWidth: 1,
    borderColor: Colors.gold500,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
  },
  adminBtnGoldText: { ...Typography.caption, color: Colors.gold600, fontWeight: '700' },
  adminBtnDanger: {
    backgroundColor: Colors.dangerBg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
  },
  adminBtnDangerText: { ...Typography.caption, color: Colors.danger, fontWeight: '700' },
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
    marginBottom: Spacing.sm,
  },
  inputLabel: {
    ...Typography.caption,
    color: Colors.slate700,
    fontWeight: '700',
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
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
  saveBtn: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md + 2,
    alignItems: 'center',
  },
  saveBtnText: { ...Typography.cardTitle, color: Colors.white },
  pressed: { opacity: 0.88 },
});
