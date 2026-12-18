import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { EmptyState, StateViewContainer } from '../components/StateViews';
import { StatePreviewBar } from '../components/StatePreviewBar';
import { isValidEmail, isValidPhone } from '../services/mockAuthService';
import { useApp } from '../store/AppContext';
import { useTrustData } from '../store/TrustDataContext';
import {
  DataViewState,
  MemberRecord,
  MemberStatus,
  MembershipTier,
  UserRole,
} from '../types/domain';
import type { RootStackParamList } from '../navigation/types';

type FilterType = 'ALL' | 'VERIFIED' | 'PENDING' | 'REJECTED';
type RoleFilter = 'ALL' | 'MEMBER' | 'DONOR' | 'VOLUNTEER';

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+'];

export const MembersScreen: React.FC = () => {
  const { t } = useTranslation();
  const { user, language } = useApp();
  const { members, verifyMember, rejectMember, updateMember, addMember } =
    useTrustData();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [viewState, setViewState] = useState<DataViewState>('ready');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');
  const [selectedMember, setSelectedMember] = useState<MemberRecord | null>(null);
  const [formModalMode, setFormModalMode] = useState<'create' | 'edit' | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Create / Edit Member form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [fullNameTa, setFullNameTa] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('MEMBER');
  const [tier, setTier] = useState<MembershipTier>('REGULAR');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [submitAsPending, setSubmitAsPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const counts = useMemo(() => {
    const verified = members.filter((m) => m.status === 'VERIFIED').length;
    const pending = members.filter((m) => m.status === 'PENDING').length;
    const rejected = members.filter((m) => m.status === 'REJECTED').length;
    return { total: members.length, verified, pending, rejected };
  }, [members]);

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (filter !== 'ALL' && m.status !== filter) return false;
      if (roleFilter !== 'ALL' && m.role !== roleFilter) return false;
      if (!q) return true;
      return (
        m.fullName.toLowerCase().includes(q) ||
        m.fullNameTa.toLowerCase().includes(q) ||
        m.membershipCode.toLowerCase().includes(q) ||
        m.city.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q)
      );
    });
  }, [members, filter, roleFilter, query]);

  const showBanner = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(null), 3500);
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFullName('');
    setFullNameTa('');
    setCity('');
    setAddress('');
    setPhone('');
    setEmergencyContactName('');
    setEmergencyContactPhone('');
    setEmail('');
    setRole('MEMBER');
    setTier('REGULAR');
    setBloodGroup('O+');
    setSubmitAsPending(false);
    setFormError(null);
    setFormModalMode('create');
  };

  const openEditModal = (m: MemberRecord) => {
    setEditingId(m.id);
    setFullName(m.fullName);
    setFullNameTa(m.fullNameTa);
    setCity(m.city);
    setAddress(m.address || '');
    setPhone(m.phone);
    setEmergencyContactName(m.emergencyContactName || '');
    setEmergencyContactPhone(m.emergencyContactPhone || '');
    setEmail(m.email);
    setRole(m.role);
    setTier(m.tier);
    setBloodGroup(m.bloodGroup || 'O+');
    setFormError(null);
    setSelectedMember(null);
    setFormModalMode('edit');
  };

  const handleSaveForm = async () => {
    if (
      !fullName.trim() ||
      !city.trim() ||
      !isValidPhone(phone) ||
      !isValidEmail(email)
    ) {
      setFormError(t('members.validationError'));
      return;
    }

    try {
      if (formModalMode === 'edit' && editingId) {
        await updateMember(editingId, {
          fullName: fullName.trim(),
          fullNameTa: fullNameTa.trim() || fullName.trim(),
          city: city.trim(),
          cityTa: city.trim(),
          address: address.trim() || undefined,
          phone: phone.trim(),
          emergencyContactName: emergencyContactName.trim() || undefined,
          emergencyContactPhone: emergencyContactPhone.trim() || undefined,
          email: email.trim(),
          role,
          tier,
          bloodGroup,
        });
        setFormModalMode(null);
        showBanner(t('members.updatedSuccess'));
        return;
      }

      const created = await addMember({
        fullName,
        fullNameTa,
        city,
        address: address.trim() || undefined,
        phone,
        emergencyContactName: emergencyContactName.trim() || undefined,
        emergencyContactPhone: emergencyContactPhone.trim() || undefined,
        email,
        role,
        tier,
        bloodGroup,
        initialStatus: submitAsPending ? 'PENDING' : 'VERIFIED',
      });
      setFormModalMode(null);
      showBanner(t('members.createdSuccess', { code: created.membershipCode }));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t('members.validationError'));
    }
  };

  const handleVerify = (member: MemberRecord) => {
    void verifyMember(member.id);
    setSelectedMember({
      ...member,
      status: 'VERIFIED',
      rejectionReason: undefined,
    });
    showBanner(t('members.verifiedSuccess'));
  };

  const handleReject = (member: MemberRecord) => {
    const reason = rejectReason.trim() || undefined;
    void rejectMember(member.id, reason);
    setSelectedMember({
      ...member,
      status: 'REJECTED',
      rejectionReason: reason ?? 'Incomplete verification details',
    });
    setRejectReason('');
    showBanner(t('members.rejectedSuccess'));
  };

  const handleGenerateCard = (member: MemberRecord) => {
    setSelectedMember(null);
    navigation.navigate('DigitalId', { memberId: member.id });
  };

  const statusBadge = (status: MemberStatus) => {
    if (status === 'VERIFIED') {
      return { bg: Colors.successBg, text: Colors.success, label: t('common.verified') };
    }
    if (status === 'REJECTED') {
      return { bg: Colors.dangerBg, text: Colors.danger, label: t('members.rejected') };
    }
    return { bg: Colors.warningBg, text: Colors.warning, label: t('common.pending') };
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.title}>{t('members.title')}</Text>
          <Text style={styles.subtitle}>{t('members.subtitle')}</Text>
        </View>
        <Pressable
          onPress={openCreateModal}
          style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
        >
          <Ionicons name="person-add-outline" size={16} color={Colors.white} />
          <Text style={styles.addBtnText}>{t('members.addMember')}</Text>
        </Pressable>
      </View>

      {bannerMessage ? (
        <View style={styles.banner}>
          <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
          <Text style={styles.bannerText}>{bannerMessage}</Text>
        </View>
      ) : null}

      <StatePreviewBar value={viewState} onChange={setViewState} />

      <StateViewContainer
        state={viewState}
        onRetry={() => setViewState('ready')}
      >
        {/* Summary Strip */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiVal}>{counts.total}</Text>
            <Text style={styles.kpiLbl}>{t('members.filterAll')}</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={[styles.kpiVal, { color: Colors.success }]}>
              {counts.verified}
            </Text>
            <Text style={styles.kpiLbl}>{t('members.filterVerified')}</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={[styles.kpiVal, { color: Colors.warning }]}>
              {counts.pending}
            </Text>
            <Text style={styles.kpiLbl}>{t('members.filterPending')}</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={[styles.kpiVal, { color: Colors.danger }]}>
              {counts.rejected}
            </Text>
            <Text style={styles.kpiLbl}>{t('members.filterRejected')}</Text>
          </View>
        </View>

        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color={Colors.slate500} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('members.searchPlaceholder')}
            placeholderTextColor={Colors.slate500}
            style={styles.searchInput}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={Colors.slate500} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {(
            [
              { key: 'ALL', label: t('members.filterAll') },
              { key: 'VERIFIED', label: t('members.filterVerified') },
              { key: 'PENDING', label: t('members.filterPending') },
              { key: 'REJECTED', label: t('members.filterRejected') },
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

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.roleFilterRow}
        >
          {(
            [
              { key: 'ALL', label: t('common.all') },
              { key: 'MEMBER', label: t('roles.MEMBER') },
              { key: 'DONOR', label: t('roles.DONOR') },
              { key: 'VOLUNTEER', label: t('roles.VOLUNTEER') },
            ] as const
          ).map((rt) => {
            const active = roleFilter === rt.key;
            return (
              <Pressable
                key={rt.key}
                onPress={() => setRoleFilter(rt.key)}
                style={[styles.roleChip, active && styles.roleChipActive]}
              >
                <Text
                  style={[
                    styles.roleChipText,
                    active && styles.roleChipTextActive,
                  ]}
                >
                  {rt.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {filteredMembers.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title={t('common.emptyTitle')}
            subtitle={t('members.emptySearch')}
          />
        ) : (
          <View style={styles.list}>
            {filteredMembers.map((m) => {
              const badge = statusBadge(m.status);
              return (
                <Pressable
                  key={m.id}
                  onPress={() => {
                    setRejectReason('');
                    setSelectedMember(m);
                  }}
                  style={({ pressed }) => [styles.card, pressed && styles.pressed]}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.memberInfo}>
                      <Text style={styles.memberName}>
                        {language === 'ta' ? m.fullNameTa : m.fullName}
                      </Text>
                      <Text style={styles.memberMeta}>
                        {m.membershipCode} • {t(`roles.${m.role}`)}
                      </Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                      <Text style={[styles.badgeText, { color: badge.text }]}>
                        {badge.label}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardFooter}>
                    <View style={styles.metaInline}>
                      <Ionicons
                        name="location-outline"
                        size={14}
                        color={Colors.emerald700}
                      />
                      <Text style={styles.footerText}>
                        {language === 'ta' ? m.cityTa : m.city}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.standingText,
                        m.subscriptionStanding === 'DUE' && styles.standingDue,
                      ]}
                    >
                      {m.subscriptionStanding === 'CURRENT'
                        ? t('members.standingCurrent')
                        : t('members.standingDue')}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </StateViewContainer>

      {/* Individual Member Profile Modal */}
      <Modal
        visible={Boolean(selectedMember)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedMember(null)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScrollWrap}>
            <View style={styles.modalSheet}>
              {selectedMember ? (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>
                      {language === 'ta'
                        ? selectedMember.fullNameTa
                        : selectedMember.fullName}
                    </Text>
                    <Pressable onPress={() => setSelectedMember(null)}>
                      <Ionicons name="close" size={24} color={Colors.slate700} />
                    </Pressable>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('digitalId.memberNo')}</Text>
                    <Text style={styles.detailValue}>
                      {selectedMember.membershipCode}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('members.roleLabel')}</Text>
                    <Text style={styles.detailValue}>
                      {t(`roles.${selectedMember.role}`)}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('digitalId.tier')}</Text>
                    <Text style={styles.detailValue}>
                      {t(`digitalId.tier_${selectedMember.tier}`)}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('digitalId.chapter')}</Text>
                    <Text style={styles.detailValue}>
                      {language === 'ta'
                        ? selectedMember.cityTa
                        : selectedMember.city}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('members.emailLabel')}</Text>
                    <Text style={styles.detailValue}>{selectedMember.email}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('members.phoneLabel')}</Text>
                    <Text style={styles.detailValue}>{selectedMember.phone}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('members.addressLabel')}</Text>
                    <Text style={styles.detailValue}>
                      {selectedMember.address || selectedMember.city}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>
                      {t('members.emergencyContactNameLabel')}
                    </Text>
                    <Text style={styles.detailValue}>
                      {selectedMember.emergencyContactName || '—'}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>
                      {t('members.emergencyContactPhoneLabel')}
                    </Text>
                    <Text style={styles.detailValue}>
                      {selectedMember.emergencyContactPhone || '—'}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('digitalId.bloodGroup')}</Text>
                    <Text style={styles.detailValue}>{selectedMember.bloodGroup}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t('digitalId.validThru')}</Text>
                    <Text style={styles.detailValue}>
                      {selectedMember.validUntil}
                    </Text>
                  </View>

                  {selectedMember.status === 'REJECTED' &&
                  selectedMember.rejectionReason ? (
                    <View style={styles.rejectNoteBox}>
                      <Text style={styles.rejectNoteText}>
                        {selectedMember.rejectionReason}
                      </Text>
                    </View>
                  ) : null}

                  <View style={styles.modalActionsRow}>
                    <Pressable
                      onPress={() => openEditModal(selectedMember)}
                      style={styles.editBtn}
                    >
                      <Ionicons
                        name="create-outline"
                        size={17}
                        color={Colors.emerald800}
                      />
                      <Text style={styles.editBtnText}>
                        {t('members.editMember')}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => handleGenerateCard(selectedMember)}
                      style={styles.cardBtn}
                    >
                      <Ionicons
                        name="qr-code-outline"
                        size={17}
                        color={Colors.gold600}
                      />
                      <Text style={styles.cardBtnText}>
                        {t('members.generateCard')}
                      </Text>
                    </Pressable>
                  </View>

                  {selectedMember.status === 'PENDING' &&
                  user?.role === 'ADMIN' ? (
                    <View style={styles.approvalSection}>
                      <Text style={styles.inputLabel}>
                        {t('members.rejectReasonLabel')}
                      </Text>
                      <TextInput
                        value={rejectReason}
                        onChangeText={setRejectReason}
                        style={styles.input}
                        placeholder={t('members.rejectReasonPlaceholder')}
                      />

                      <View style={styles.approvalBtns}>
                        <Pressable
                          onPress={() => handleVerify(selectedMember)}
                          style={styles.verifyBtn}
                        >
                          <Ionicons
                            name="shield-checkmark"
                            size={18}
                            color={Colors.white}
                          />
                          <Text style={styles.verifyBtnText}>
                            {t('members.verifyAction')}
                          </Text>
                        </Pressable>

                        <Pressable
                          onPress={() => handleReject(selectedMember)}
                          style={styles.rejectBtn}
                        >
                          <Ionicons
                            name="close-circle-outline"
                            size={18}
                            color={Colors.danger}
                          />
                          <Text style={styles.rejectBtnText}>
                            {t('members.rejectAction')}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : null}

                  <Pressable
                    onPress={() => setSelectedMember(null)}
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

      {/* Register / Edit Member Modal */}
      <Modal
        visible={Boolean(formModalMode)}
        transparent
        animationType="slide"
        onRequestClose={() => setFormModalMode(null)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScrollWrap}>
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {formModalMode === 'edit'
                    ? t('members.editMemberTitle')
                    : t('members.newMemberTitle')}
                </Text>
                <Pressable onPress={() => setFormModalMode(null)}>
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
                placeholder="e.g. Bilal Ahmed"
              />

              <Text style={styles.inputLabel}>{t('members.fullNameTaLabel')}</Text>
              <TextInput
                value={fullNameTa}
                onChangeText={setFullNameTa}
                style={styles.input}
                placeholder="எ.கா. பிலால் அகமது"
              />

              <Text style={styles.inputLabel}>{t('members.cityLabel')}</Text>
              <TextInput
                value={city}
                onChangeText={setCity}
                style={styles.input}
                placeholder="e.g. Salem"
              />

              <Text style={styles.inputLabel}>{t('members.addressLabel')}</Text>
              <TextInput
                value={address}
                onChangeText={setAddress}
                style={styles.input}
                placeholder="e.g. 14 Mosque Street, Salem"
              />

              <Text style={styles.inputLabel}>{t('members.phoneLabel')}</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                style={styles.input}
                placeholder="+91 98400 00000"
                keyboardType="phone-pad"
              />

              <Text style={styles.inputLabel}>{t('members.emergencyContactNameLabel')}</Text>
              <TextInput
                value={emergencyContactName}
                onChangeText={setEmergencyContactName}
                style={styles.input}
                placeholder="e.g. Abdul Karim (Brother)"
              />

              <Text style={styles.inputLabel}>{t('members.emergencyContactPhoneLabel')}</Text>
              <TextInput
                value={emergencyContactPhone}
                onChangeText={setEmergencyContactPhone}
                style={styles.input}
                placeholder="+91 98400 00001"
                keyboardType="phone-pad"
              />

              <Text style={styles.inputLabel}>{t('members.emailLabel')}</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                placeholder="bilal@example.org"
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>{t('members.roleLabel')}</Text>
              <View style={styles.chipRow}>
                {(['MEMBER', 'DONOR', 'VOLUNTEER'] as UserRole[]).map((r) => (
                  <Pressable
                    key={r}
                    onPress={() => setRole(r)}
                    style={[styles.choiceChip, role === r && styles.choiceChipActive]}
                  >
                    <Text
                      style={[
                        styles.choiceChipText,
                        role === r && styles.choiceChipTextActive,
                      ]}
                    >
                      {t(`roles.${r}`)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.inputLabel}>{t('members.tierLabel')}</Text>
              <View style={styles.chipRow}>
                {(['REGULAR', 'PATRON', 'YOUTH'] as MembershipTier[]).map((tr) => (
                  <Pressable
                    key={tr}
                    onPress={() => setTier(tr)}
                    style={[styles.choiceChip, tier === tr && styles.choiceChipActive]}
                  >
                    <Text
                      style={[
                        styles.choiceChipText,
                        tier === tr && styles.choiceChipTextActive,
                      ]}
                    >
                      {t(`digitalId.tier_${tr}`)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.inputLabel}>{t('members.bloodGroupLabel')}</Text>
              <View style={styles.chipRow}>
                {BLOOD_GROUPS.map((bg) => (
                  <Pressable
                    key={bg}
                    onPress={() => setBloodGroup(bg)}
                    style={[
                      styles.choiceChip,
                      bloodGroup === bg && styles.choiceChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.choiceChipText,
                        bloodGroup === bg && styles.choiceChipTextActive,
                      ]}
                    >
                      {bg}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {formModalMode === 'create' ? (
                <View style={styles.switchRow}>
                  <Text style={styles.switchLabel}>
                    {t('members.submitAsPending')}
                  </Text>
                  <Switch
                    value={submitAsPending}
                    onValueChange={setSubmitAsPending}
                    trackColor={{ false: Colors.slate300, true: Colors.emerald600 }}
                  />
                </View>
              ) : null}

              <Pressable onPress={handleSaveForm} style={styles.saveFormBtn}>
                <Text style={styles.verifyBtnText}>
                  {formModalMode === 'edit'
                    ? t('members.saveChanges')
                    : t('members.createBtn')}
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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.emerald700,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.pill,
  },
  addBtnText: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.successBg,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  bannerText: { ...Typography.caption, color: Colors.success, flex: 1 },
  kpiRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  kpiBox: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm + 2,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.slate200,
  },
  kpiVal: { ...Typography.sectionTitle, color: Colors.emerald800 },
  kpiLbl: { ...Typography.micro, color: Colors.slate500, marginTop: 2 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  searchInput: { flex: 1, ...Typography.body, color: Colors.slate900 },
  filterRow: { gap: Spacing.sm, paddingBottom: Spacing.sm },
  filterPill: {
    paddingHorizontal: Spacing.md + 2,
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
  roleFilterRow: { gap: Spacing.xs + 2, paddingBottom: Spacing.md },
  roleChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 1,
    borderRadius: Radius.pill,
    backgroundColor: Colors.slate100,
  },
  roleChipActive: { backgroundColor: Colors.gold100, borderWidth: 1, borderColor: Colors.gold500 },
  roleChipText: { ...Typography.micro, color: Colors.slate700 },
  roleChipTextActive: { color: Colors.gold600 },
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
    marginBottom: Spacing.sm,
  },
  memberInfo: { flex: 1 },
  memberName: { ...Typography.cardTitle, color: Colors.slate900 },
  memberMeta: { ...Typography.caption, color: Colors.slate500, marginTop: 2 },
  badge: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.pill,
  },
  badgeText: { ...Typography.micro },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.slate100,
  },
  metaInline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { ...Typography.caption, color: Colors.slate700 },
  standingText: { ...Typography.micro, color: Colors.success },
  standingDue: { color: Colors.warning },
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
    marginBottom: Spacing.lg,
  },
  modalTitle: { ...Typography.screenTitle, color: Colors.slate900, flex: 1 },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate100,
    gap: Spacing.sm,
  },
  detailLabel: { ...Typography.body, color: Colors.slate500 },
  detailValue: {
    ...Typography.cardTitle,
    color: Colors.slate900,
    textAlign: 'right',
    flexShrink: 1,
  },
  rejectNoteBox: {
    backgroundColor: Colors.dangerBg,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  rejectNoteText: { ...Typography.caption, color: Colors.danger },
  modalActionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.emerald50,
    borderWidth: 1,
    borderColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
  },
  editBtnText: { ...Typography.caption, color: Colors.emerald800, fontWeight: '700' },
  cardBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.gold100,
    borderWidth: 1,
    borderColor: Colors.gold500,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
  },
  cardBtnText: { ...Typography.caption, color: Colors.gold600, fontWeight: '700' },
  approvalSection: { marginTop: Spacing.md },
  approvalBtns: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  verifyBtn: {
    flex: 1,
    backgroundColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  verifyBtnText: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
  rejectBtn: {
    flex: 1,
    backgroundColor: Colors.dangerBg,
    borderWidth: 1,
    borderColor: '#F5D0CD',
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  rejectBtnText: { ...Typography.caption, color: Colors.danger, fontWeight: '700' },
  saveFormBtn: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md + 2,
    alignItems: 'center',
  },
  closeBtn: {
    marginTop: Spacing.md,
    backgroundColor: Colors.slate100,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  closeBtnText: { ...Typography.cardTitle, color: Colors.slate700 },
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
  formError: {
    ...Typography.caption,
    color: Colors.danger,
    backgroundColor: Colors.dangerBg,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.xs },
  choiceChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 3,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.slate200,
    backgroundColor: Colors.slate100,
  },
  choiceChipActive: {
    backgroundColor: Colors.emerald700,
    borderColor: Colors.emerald700,
  },
  choiceChipText: { ...Typography.caption, color: Colors.slate700 },
  choiceChipTextActive: { color: Colors.white, fontWeight: '700' },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  switchLabel: { ...Typography.body, color: Colors.slate700 },
  pressed: { opacity: 0.88 },
});
