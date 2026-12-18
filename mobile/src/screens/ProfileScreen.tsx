import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { IslamicHeader } from '../components/IslamicHeader';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';

export const ProfileScreen: React.FC = () => {
  const { t } = useTranslation();
  const { user, language, updateCurrentProfile, signOut } = useApp();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [editOpen, setEditOpen] = useState(false);
  const [phoneDraft, setPhoneDraft] = useState(user?.phone ?? '');
  const [cityDraft, setCityDraft] = useState(user?.city ?? '');
  const [addressDraft, setAddressDraft] = useState(user?.address ?? '');
  const [emergencyNameDraft, setEmergencyNameDraft] = useState(
    user?.emergencyContactName ?? ''
  );
  const [emergencyPhoneDraft, setEmergencyPhoneDraft] = useState(
    user?.emergencyContactPhone ?? ''
  );

  if (!user) return null;

  const initials = user.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const handleOpenEdit = () => {
    setPhoneDraft(user.phone);
    setCityDraft(user.city);
    setAddressDraft(user.address ?? '');
    setEmergencyNameDraft(user.emergencyContactName ?? '');
    setEmergencyPhoneDraft(user.emergencyContactPhone ?? '');
    setEditOpen(true);
  };

  const handleSaveEdit = () => {
    if (phoneDraft.trim() && cityDraft.trim()) {
      updateCurrentProfile({
        phone: phoneDraft.trim(),
        city: cityDraft.trim(),
        cityTa: cityDraft.trim(),
        address: addressDraft.trim() || undefined,
        emergencyContactName: emergencyNameDraft.trim() || undefined,
        emergencyContactPhone: emergencyPhoneDraft.trim() || undefined,
      });
    }
    setEditOpen(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <IslamicHeader
          title={t('profile.title')}
          subtitle={language === 'ta' ? user.fullNameTa : user.fullName}
        />

        <View style={styles.body}>
          {/* Identity Hero Card */}
          <View style={styles.heroCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.heroInfo}>
              <Text style={styles.heroName}>
                {language === 'ta' ? user.fullNameTa : user.fullName}
              </Text>
              <Text style={styles.heroRole}>{t(`roles.${user.role}`)}</Text>
              <View style={styles.verifiedChip}>
                <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
                <Text style={styles.verifiedChipText}>{t('common.verified')}</Text>
              </View>
            </View>
          </View>

          {/* Details Card */}
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.label}>{t('profile.memberCode')}</Text>
              <Text style={styles.value}>{user.membershipCode}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>{t('members.emailLabel')}</Text>
              <Text style={styles.value}>{user.email}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>{t('members.phoneLabel')}</Text>
              <Text style={styles.value}>{user.phone}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>{t('profile.city')}</Text>
              <Text style={styles.value}>
                {language === 'ta' ? user.cityTa : user.city}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>{t('members.addressLabel')}</Text>
              <Text style={styles.value}>{user.address || user.city}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>{t('members.emergencyContactNameLabel')}</Text>
              <Text style={styles.value}>{user.emergencyContactName || '—'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>{t('members.emergencyContactPhoneLabel')}</Text>
              <Text style={styles.value}>{user.emergencyContactPhone || '—'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>{t('profile.joined')}</Text>
              <Text style={styles.value}>{user.joinedDate}</Text>
            </View>
          </View>

          <Pressable
            onPress={() => navigation.navigate('DigitalId')}
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
          >
            <Ionicons name="qr-code-outline" size={19} color={Colors.white} />
            <Text style={styles.primaryBtnText}>{t('profile.openDigitalCard')}</Text>
          </Pressable>

          <View style={styles.actionRow}>
            <Pressable
              onPress={handleOpenEdit}
              style={({ pressed }) => [styles.outlineBtn, pressed && styles.pressed]}
            >
              <Ionicons name="create-outline" size={18} color={Colors.emerald800} />
              <Text style={styles.outlineBtnText}>{t('profile.editContact')}</Text>
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('Settings')}
              style={({ pressed }) => [styles.outlineBtn, pressed && styles.pressed]}
            >
              <Ionicons name="settings-outline" size={18} color={Colors.emerald800} />
              <Text style={styles.outlineBtnText}>{t('profile.openSettings')}</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={signOut}
            style={({ pressed }) => [styles.signOutBtn, pressed && styles.pressed]}
          >
            <Ionicons name="swap-horizontal-outline" size={18} color={Colors.gold600} />
            <Text style={styles.signOutText}>{t('common.switchRole')}</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        visible={editOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setEditOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>{t('profile.editContact')}</Text>
            <Text style={styles.inputLabel}>{t('members.phoneLabel')}</Text>
            <TextInput
              value={phoneDraft}
              onChangeText={setPhoneDraft}
              style={styles.input}
              keyboardType="phone-pad"
            />
            <Text style={styles.inputLabel}>{t('profile.city')}</Text>
            <TextInput
              value={cityDraft}
              onChangeText={setCityDraft}
              style={styles.input}
            />
            <Text style={styles.inputLabel}>{t('members.addressLabel')}</Text>
            <TextInput
              value={addressDraft}
              onChangeText={setAddressDraft}
              style={styles.input}
              placeholder="e.g. 14 Mosque Street, Royapettah, Chennai"
            />
            <Text style={styles.inputLabel}>{t('members.emergencyContactNameLabel')}</Text>
            <TextInput
              value={emergencyNameDraft}
              onChangeText={setEmergencyNameDraft}
              style={styles.input}
              placeholder="e.g. Abdul Karim (Brother)"
            />
            <Text style={styles.inputLabel}>{t('members.emergencyContactPhoneLabel')}</Text>
            <TextInput
              value={emergencyPhoneDraft}
              onChangeText={setEmergencyPhoneDraft}
              style={styles.input}
              keyboardType="phone-pad"
              placeholder="+91 98400 00001"
            />
            <View style={styles.modalBtns}>
              <Pressable
                onPress={() => setEditOpen(false)}
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelBtnText}>{t('common.cancel')}</Text>
              </Pressable>
              <Pressable onPress={handleSaveEdit} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>{t('common.save')}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.ivory },
  scrollContent: { paddingBottom: Spacing.xxxl },
  body: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg, gap: Spacing.md },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    gap: Spacing.md,
    ...Shadows.card,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: Radius.pill,
    backgroundColor: Colors.emerald800,
    borderWidth: 2,
    borderColor: Colors.gold500,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...Typography.screenTitle, color: Colors.white },
  heroInfo: { flex: 1 },
  heroName: { ...Typography.sectionTitle, color: Colors.slate900 },
  heroRole: { ...Typography.caption, color: Colors.slate500, marginTop: 2 },
  verifiedChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: Spacing.xs,
    backgroundColor: Colors.successBg,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  verifiedChipText: { ...Typography.micro, color: Colors.success },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    ...Shadows.card,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm + 2,
    gap: Spacing.md,
  },
  divider: { height: 1, backgroundColor: Colors.slate100 },
  label: { ...Typography.body, color: Colors.slate500 },
  value: {
    ...Typography.cardTitle,
    color: Colors.slate900,
    textAlign: 'right',
    flexShrink: 1,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.lg,
    ...Shadows.elevated,
  },
  primaryBtnText: { ...Typography.cardTitle, color: Colors.white },
  actionRow: { flexDirection: 'row', gap: Spacing.md },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
  },
  outlineBtnText: { ...Typography.caption, color: Colors.emerald800, fontWeight: '700' },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.gold100,
    borderWidth: 1.5,
    borderColor: Colors.gold500,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md + 2,
  },
  signOutText: { ...Typography.cardTitle, color: Colors.emerald900 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 28, 24, 0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  modalTitle: { ...Typography.screenTitle, color: Colors.slate900, marginBottom: Spacing.md },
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
  modalBtns: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.xl },
  cancelBtn: {
    flex: 1,
    backgroundColor: Colors.slate100,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  cancelBtnText: { ...Typography.cardTitle, color: Colors.slate700 },
  saveBtn: {
    flex: 1,
    backgroundColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  saveBtnText: { ...Typography.cardTitle, color: Colors.white },
  pressed: { opacity: 0.88 },
});
