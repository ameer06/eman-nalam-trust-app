import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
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
import { isValidEmail, isValidPhone } from '../services/mockAuthService';
import { useApp } from '../store/AppContext';
import { useTrustData } from '../store/TrustDataContext';
import {
  DataViewState,
  VolunteerProfile,
  VolunteerTaskStatus,
} from '../types/domain';

type ActiveSegment = 'DUTIES' | 'PROFILES';

const SKILL_OPTIONS = [
  'Logistics',
  'Medical Aid',
  'Education',
  'Counselling',
  'Food Distribution',
  'Registration Desk',
];

const STATUS_COLORS: Record<VolunteerTaskStatus, { bg: string; text: string }> = {
  OPEN: { bg: Colors.gold100, text: Colors.gold600 },
  ASSIGNED: { bg: Colors.infoBg, text: Colors.info },
  COMPLETED: { bg: Colors.successBg, text: Colors.success },
};

export const VolunteersScreen: React.FC = () => {
  const { t } = useTranslation();
  const { user, language } = useApp();
  const {
    volunteers,
    volunteerTasks,
    events,
    registerVolunteer,
    assignVolunteerToEvent,
    acceptVolunteerTask,
    completeVolunteerTask,
  } = useTrustData();

  const [viewState, setViewState] = useState<DataViewState>('ready');
  const [segment, setSegment] = useState<ActiveSegment>('DUTIES');
  const [selectedVol, setSelectedVol] = useState<VolunteerProfile | null>(null);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  // Registration form
  const [fullName, setFullName] = useState('');
  const [fullNameTa, setFullNameTa] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [availability, setAvailability] = useState('Weekends');
  const [skills, setSkills] = useState<string[]>(['Logistics']);
  const [formError, setFormError] = useState<string | null>(null);

  const stats = useMemo(() => {
    const profileHours = volunteers.reduce((acc, v) => acc + v.hoursLogged, 0);
    const completed = volunteerTasks.filter((vt) => vt.status === 'COMPLETED').length;
    const open = volunteerTasks.filter((vt) => vt.status === 'OPEN').length;
    return {
      hoursLogged: profileHours,
      completed,
      open,
      totalVolunteers: volunteers.length,
    };
  }, [volunteers, volunteerTasks]);

  const showNotice = (msg: string) => {
    setBanner(msg);
    setTimeout(() => setBanner(null), 3500);
  };

  const toggleSkill = (skill: string) => {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleRegister = async () => {
    if (
      !fullName.trim() ||
      !city.trim() ||
      !isValidPhone(phone) ||
      !isValidEmail(email)
    ) {
      setFormError(t('volunteers.validationError'));
      return;
    }

    const created = await registerVolunteer({
      fullName,
      fullNameTa,
      city,
      phone,
      email,
      skills,
      availability,
    });

    setFullName('');
    setFullNameTa('');
    setCity('');
    setPhone('');
    setEmail('');
    setFormError(null);
    setRegisterOpen(false);
    setSegment('PROFILES');
    showNotice(t('volunteers.registerSuccess', { code: created.volunteerCode }));
  };

  const handleAssignEvent = (volunteerId: string, eventId: string) => {
    assignVolunteerToEvent(volunteerId, eventId);
    showNotice(t('volunteers.assignedSuccess'));
  };

  const upcomingEvents = events.filter((e) => e.status === 'UPCOMING');

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.title}>{t('volunteers.title')}</Text>
          <Text style={styles.subtitle}>{t('volunteers.subtitle')}</Text>
        </View>
        <Pressable
          onPress={() => setRegisterOpen(true)}
          style={({ pressed }) => [styles.registerBtn, pressed && styles.pressed]}
        >
          <Ionicons name="person-add-outline" size={16} color={Colors.white} />
          <Text style={styles.registerBtnText}>
            {t('volunteers.registerBtn')}
          </Text>
        </Pressable>
      </View>

      {banner ? (
        <View style={styles.toastBanner}>
          <Ionicons name="checkmark-circle" size={17} color={Colors.success} />
          <Text style={styles.toastText}>{banner}</Text>
        </View>
      ) : null}

      <StatePreviewBar value={viewState} onChange={setViewState} />

      <StateViewContainer
        state={viewState}
        onRetry={() => setViewState('ready')}
      >
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiValue}>{stats.totalVolunteers}</Text>
            <Text style={styles.kpiLabel}>{t('volunteers.activeVolunteers')}</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiValue}>{stats.hoursLogged}h</Text>
            <Text style={styles.kpiLabel}>{t('volunteers.hoursLogged')}</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiValue}>{stats.completed}</Text>
            <Text style={styles.kpiLabel}>{t('volunteers.completedDrives')}</Text>
          </View>
          <View style={[styles.kpiCard, styles.kpiGold]}>
            <Text style={[styles.kpiValue, styles.kpiGoldVal]}>{stats.open}</Text>
            <Text style={styles.kpiLabel}>{t('volunteers.openTasks')}</Text>
          </View>
        </View>

        {/* Segment Switch */}
        <View style={styles.segmentRow}>
          <Pressable
            onPress={() => setSegment('DUTIES')}
            style={[
              styles.segmentBtn,
              segment === 'DUTIES' && styles.segmentBtnActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                segment === 'DUTIES' && styles.segmentTextActive,
              ]}
            >
              {t('volunteers.tabDuties')}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSegment('PROFILES')}
            style={[
              styles.segmentBtn,
              segment === 'PROFILES' && styles.segmentBtnActive,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                segment === 'PROFILES' && styles.segmentTextActive,
              ]}
            >
              {t('volunteers.tabProfiles')}
            </Text>
          </Pressable>
        </View>

        {segment === 'DUTIES' ? (
          volunteerTasks.length === 0 ? (
            <EmptyState icon="hand-left-outline" />
          ) : (
            <View style={styles.list}>
              {volunteerTasks.map((task) => {
                const badge = STATUS_COLORS[task.status];
                return (
                  <View key={task.id} style={styles.card}>
                    <View style={styles.cardTop}>
                      <Text style={styles.driveLabel}>
                        {language === 'ta' ? task.driveTa : task.driveEn}
                      </Text>
                      <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                        <Text style={[styles.badgeText, { color: badge.text }]}>
                          {t(`volunteers.status${task.status}`)}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.taskTitle}>
                      {language === 'ta' ? task.titleTa : task.titleEn}
                    </Text>

                    <View style={styles.metaRow}>
                      <Ionicons
                        name="location-outline"
                        size={14}
                        color={Colors.emerald700}
                      />
                      <Text style={styles.metaText}>
                        {language === 'ta' ? task.cityTa : task.city} • {task.date} •{' '}
                        {t('volunteers.hoursEst', { hrs: task.hoursEstimate })}
                      </Text>
                    </View>

                    {task.assignedTo ? (
                      <Text style={styles.assignedText}>
                        {t('volunteers.assignedTo', { name: task.assignedTo })}
                      </Text>
                    ) : null}

                    {task.status === 'OPEN' ? (
                      <Pressable
                        onPress={() =>
                          acceptVolunteerTask(
                            task.id,
                            user?.fullName ?? 'Trust Volunteer'
                          )
                        }
                        style={({ pressed }) => [
                          styles.actionBtn,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Ionicons
                          name="hand-left-outline"
                          size={16}
                          color={Colors.white}
                        />
                        <Text style={styles.actionBtnText}>
                          {t('volunteers.acceptTask')}
                        </Text>
                      </Pressable>
                    ) : null}

                    {task.status === 'ASSIGNED' ? (
                      <Pressable
                        onPress={() => completeVolunteerTask(task.id)}
                        style={({ pressed }) => [
                          styles.completeBtn,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Ionicons
                          name="checkmark-done"
                          size={16}
                          color={Colors.emerald800}
                        />
                        <Text style={styles.completeBtnText}>
                          {t('volunteers.completeTask', {
                            hrs: task.hoursEstimate,
                          })}
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                );
              })}
            </View>
          )
        ) : (
          <View style={styles.list}>
            {volunteers.map((vol) => {
              const initials = vol.fullName
                .split(' ')
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase())
                .join('');
              return (
                <Pressable
                  key={vol.id}
                  onPress={() => setSelectedVol(vol)}
                  style={({ pressed }) => [styles.card, pressed && styles.pressed]}
                >
                  <View style={styles.profileTop}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{initials}</Text>
                    </View>
                    <View style={styles.profileInfo}>
                      <Text style={styles.taskTitle}>
                        {language === 'ta' ? vol.fullNameTa : vol.fullName}
                      </Text>
                      <Text style={styles.metaText}>
                        {vol.volunteerCode} •{' '}
                        {language === 'ta' ? vol.cityTa : vol.city}
                      </Text>
                      <Text style={styles.hoursLine}>
                        {vol.hoursLogged}h •{' '}
                        {t('volunteers.eventsCompleted', {
                          count: vol.eventsCompleted,
                        })}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.skillRow}>
                    {vol.skills.map((sk) => (
                      <View key={sk} style={styles.skillPill}>
                        <Text style={styles.skillText}>{sk}</Text>
                      </View>
                    ))}
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </StateViewContainer>

      {/* Volunteer Profile & Event Assignment Modal */}
      <Modal
        visible={Boolean(selectedVol)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedVol(null)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScrollWrap}>
            <View style={styles.modalSheet}>
              {selectedVol ? (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>
                      {language === 'ta'
                        ? selectedVol.fullNameTa
                        : selectedVol.fullName}
                    </Text>
                    <Pressable onPress={() => setSelectedVol(null)}>
                      <Ionicons name="close" size={24} color={Colors.slate700} />
                    </Pressable>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('digitalId.memberNo')}</Text>
                    <Text style={styles.detailValue}>
                      {selectedVol.volunteerCode}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('digitalId.chapter')}</Text>
                    <Text style={styles.detailValue}>
                      {language === 'ta' ? selectedVol.cityTa : selectedVol.city}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('members.phoneLabel')}</Text>
                    <Text style={styles.detailValue}>{selectedVol.phone}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>
                      {t('volunteers.availabilityLabel')}
                    </Text>
                    <Text style={styles.detailValue}>
                      {selectedVol.availability}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>
                      {t('volunteers.hoursLogged')}
                    </Text>
                    <Text style={styles.detailValue}>
                      {selectedVol.hoursLogged}h (
                      {t('volunteers.eventsCompleted', {
                        count: selectedVol.eventsCompleted,
                      })}
                      )
                    </Text>
                  </View>

                  <Text style={styles.assignHeader}>
                    {t('volunteers.assignToEventTitle')}
                  </Text>
                  <View style={styles.assignList}>
                    {upcomingEvents.map((evt) => {
                      const alreadyAssigned = evt.assignedVolunteerIds.includes(
                        selectedVol.id
                      );
                      return (
                        <Pressable
                          key={evt.id}
                          onPress={() =>
                            handleAssignEvent(selectedVol.id, evt.id)
                          }
                          style={[
                            styles.assignItem,
                            alreadyAssigned && styles.assignItemDone,
                          ]}
                        >
                          <Text style={styles.assignItemText}>
                            {alreadyAssigned ? '✓ ' : '+ '}
                            {language === 'ta' ? evt.titleTa : evt.titleEn}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <Pressable
                    onPress={() => setSelectedVol(null)}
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

      {/* Register Volunteer Modal */}
      <Modal
        visible={registerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setRegisterOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScrollWrap}>
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {t('volunteers.registerModalTitle')}
                </Text>
                <Pressable onPress={() => setRegisterOpen(false)}>
                  <Ionicons name="close" size={24} color={Colors.slate700} />
                </Pressable>
              </View>

              {formError ? (
                <Text style={styles.formError}>{formError}</Text>
              ) : null}

              <Text style={styles.inputLabel}>{t('members.fullNameLabel')}</Text>
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                style={styles.input}
                placeholder="e.g. Imran Khan"
              />

              <Text style={styles.inputLabel}>{t('members.fullNameTaLabel')}</Text>
              <TextInput
                value={fullNameTa}
                onChangeText={setFullNameTa}
                style={styles.input}
                placeholder="எ.கா. இம்ரான் கான்"
              />

              <Text style={styles.inputLabel}>{t('members.cityLabel')}</Text>
              <TextInput
                value={city}
                onChangeText={setCity}
                style={styles.input}
                placeholder="Chennai Central"
              />

              <Text style={styles.inputLabel}>{t('members.phoneLabel')}</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                style={styles.input}
                placeholder="+91 98400 00000"
                keyboardType="phone-pad"
              />

              <Text style={styles.inputLabel}>{t('members.emailLabel')}</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                placeholder="imran@example.org"
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>
                {t('volunteers.availabilityLabel')}
              </Text>
              <TextInput
                value={availability}
                onChangeText={setAvailability}
                style={styles.input}
                placeholder="Weekends & Evenings"
              />

              <Text style={styles.inputLabel}>{t('volunteers.skillsLabel')}</Text>
              <View style={styles.skillRow}>
                {SKILL_OPTIONS.map((sk) => {
                  const active = skills.includes(sk);
                  return (
                    <Pressable
                      key={sk}
                      onPress={() => toggleSkill(sk)}
                      style={[
                        styles.choiceChip,
                        active && styles.choiceChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.choiceChipText,
                          active && styles.choiceChipTextActive,
                        ]}
                      >
                        {sk}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable onPress={handleRegister} style={styles.submitBtn}>
                <Text style={styles.submitBtnText}>
                  {t('volunteers.registerBtn')}
                </Text>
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
  registerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.emerald700,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.pill,
  },
  registerBtnText: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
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
  kpiRow: { flexDirection: 'row', gap: Spacing.xs + 2, marginBottom: Spacing.md },
  kpiCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.slate200,
    ...Shadows.card,
  },
  kpiGold: { backgroundColor: Colors.gold100, borderColor: Colors.gold200 },
  kpiValue: { ...Typography.sectionTitle, color: Colors.emerald800 },
  kpiGoldVal: { color: Colors.gold600 },
  kpiLabel: {
    ...Typography.micro,
    color: Colors.slate500,
    textAlign: 'center',
    marginTop: 2,
  },
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: Colors.slate200,
    borderRadius: Radius.pill,
    padding: 3,
    marginBottom: Spacing.lg,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: Spacing.sm + 1,
    borderRadius: Radius.pill,
    alignItems: 'center',
  },
  segmentBtnActive: { backgroundColor: Colors.white },
  segmentText: { ...Typography.caption, color: Colors.slate700, fontWeight: '600' },
  segmentTextActive: { color: Colors.emerald800, fontWeight: '700' },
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
    gap: Spacing.sm,
  },
  driveLabel: { ...Typography.micro, color: Colors.emerald700, flex: 1 },
  badge: { paddingHorizontal: Spacing.sm + 2, paddingVertical: Spacing.xs, borderRadius: Radius.pill },
  badgeText: { ...Typography.micro },
  taskTitle: { ...Typography.cardTitle, color: Colors.slate900 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: Spacing.xs + 2 },
  metaText: { ...Typography.caption, color: Colors.slate500 },
  assignedText: { ...Typography.caption, color: Colors.info, marginTop: Spacing.xs, fontWeight: '600' },
  actionBtn: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.emerald700,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
  },
  actionBtnText: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
  completeBtn: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.emerald50,
    borderWidth: 1.5,
    borderColor: Colors.emerald700,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
  },
  completeBtnText: { ...Typography.caption, color: Colors.emerald800, fontWeight: '700' },
  profileTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.sm },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    backgroundColor: Colors.emerald800,
    borderWidth: 1.5,
    borderColor: Colors.gold500,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...Typography.cardTitle, color: Colors.white },
  profileInfo: { flex: 1 },
  hoursLine: { ...Typography.micro, color: Colors.emerald700, marginTop: 2 },
  skillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs + 2 },
  skillPill: {
    backgroundColor: Colors.emerald50,
    borderWidth: 1,
    borderColor: Colors.emerald100,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  skillText: { ...Typography.micro, color: Colors.emerald800 },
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
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate100,
  },
  detailLabel: { ...Typography.body, color: Colors.slate500 },
  detailValue: { ...Typography.cardTitle, color: Colors.slate900 },
  assignHeader: {
    ...Typography.cardTitle,
    color: Colors.slate900,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  assignList: { gap: Spacing.xs },
  assignItem: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.ivory,
    borderWidth: 1,
    borderColor: Colors.slate200,
  },
  assignItemDone: { backgroundColor: Colors.emerald50, borderColor: Colors.emerald700 },
  assignItemText: { ...Typography.caption, color: Colors.emerald900, fontWeight: '600' },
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
  submitBtn: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md + 2,
    alignItems: 'center',
  },
  submitBtnText: { ...Typography.cardTitle, color: Colors.white },
  pressed: { opacity: 0.88 },
});
