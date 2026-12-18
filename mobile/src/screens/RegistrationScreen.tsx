import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { IslamicHeader } from '../components/IslamicHeader';
import { isValidEmail, isValidPhone } from '../services/mockAuthService';
import { useApp } from '../store/AppContext';
import { useTrustData } from '../store/TrustDataContext';
import { MembershipTier, UserRole } from '../types/domain';
import type { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Registration'>;

export const RegistrationScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const {
    backendMode,
    authLoading,
    setBackendMode,
    signInWithProfile,
    registerWithBackend,
  } = useApp();
  const { addMember } = useTrustData();

  const [fullName, setFullName] = useState('');
  const [fullNameTa, setFullNameTa] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [role, setRole] = useState<UserRole>('MEMBER');
  const [tier, setTier] = useState<MembershipTier>('REGULAR');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    if (!fullName.trim() || !phone.trim() || !email.trim() || !city.trim()) {
      setError(t('registration.validationRequired'));
      return;
    }
    if (!isValidEmail(email)) {
      setError(t('registration.validationEmail'));
      return;
    }
    if (!isValidPhone(phone)) {
      setError(t('registration.validationPhone'));
      return;
    }

    if (backendMode === 'LIVE') {
      if (password.length < 8 || password !== confirmPassword) {
        setError(t('sync.registerPasswordMin'));
        return;
      }
      setError(null);
      try {
        await registerWithBackend({
          fullName,
          fullNameTa,
          email,
          password,
          role,
          phone,
          city,
          address: address.trim() || undefined,
          emergencyContactName: emergencyContactName.trim() || undefined,
          emergencyContactPhone: emergencyContactPhone.trim() || undefined,
          tier,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Registration failed');
      }
      return;
    }

    if (password.length < 6 || password !== confirmPassword) {
      setError(t('registration.validationPassword'));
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
    });

    signInWithProfile(
      {
        id: created.id,
        fullName: created.fullName,
        fullNameTa: created.fullNameTa,
        role: created.role,
        membershipCode: created.membershipCode,
        email: created.email,
        phone: created.phone,
        city: created.city,
        cityTa: created.cityTa,
        address: created.address,
        emergencyContactName: created.emergencyContactName,
        emergencyContactPhone: created.emergencyContactPhone,
        joinedDate: created.joinedDate,
        verified: true,
      },
      true
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <IslamicHeader
          title={t('registration.title')}
          subtitle={t('registration.subtitle')}
        />

        <View style={styles.body}>
          <View style={styles.card}>
            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={Colors.danger} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.errorText}>{error}</Text>
                  {backendMode === 'LIVE' ? (
                    <Pressable
                      onPress={() => {
                        setBackendMode('MOCK');
                        setError(null);
                      }}
                      style={{ marginTop: 4 }}
                    >
                      <Text style={{ ...Typography.micro, color: Colors.emerald700, fontWeight: '700' }}>
                        {t('sync.useDemoMode')}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            ) : null}

            <Text style={styles.label}>{t('members.fullNameLabel')}</Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              style={styles.input}
              placeholder="e.g. Mohamed Bilal"
            />

            <Text style={styles.label}>{t('members.fullNameTaLabel')}</Text>
            <TextInput
              value={fullNameTa}
              onChangeText={setFullNameTa}
              style={styles.input}
              placeholder="எ.கா. முகமது பிலால்"
            />

            <Text style={styles.label}>{t('members.phoneLabel')}</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              style={styles.input}
              placeholder="+91 98400 00000"
              keyboardType="phone-pad"
            />

            <Text style={styles.label}>{t('members.emailLabel')}</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              placeholder="name@example.org"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.label}>{t('members.cityLabel')}</Text>
            <TextInput
              value={city}
              onChangeText={setCity}
              style={styles.input}
              placeholder="e.g. Chennai Central"
            />

            <Text style={styles.label}>{t('members.addressLabel')}</Text>
            <TextInput
              value={address}
              onChangeText={setAddress}
              style={styles.input}
              placeholder="e.g. 14 Mosque Street, Royapettah, Chennai"
            />

            <Text style={styles.label}>{t('members.emergencyContactNameLabel')}</Text>
            <TextInput
              value={emergencyContactName}
              onChangeText={setEmergencyContactName}
              style={styles.input}
              placeholder="e.g. Abdul Karim (Brother)"
            />

            <Text style={styles.label}>{t('members.emergencyContactPhoneLabel')}</Text>
            <TextInput
              value={emergencyContactPhone}
              onChangeText={setEmergencyContactPhone}
              style={styles.input}
              placeholder="+91 98400 00001"
              keyboardType="phone-pad"
            />

            <Text style={styles.label}>{t('members.roleLabel')}</Text>
            <View style={styles.chipRow}>
              {(['MEMBER', 'DONOR', 'BENEFICIARY', 'VOLUNTEER'] as UserRole[]).map(
                (r) => (
                  <Pressable
                    key={r}
                    onPress={() => setRole(r)}
                    style={[styles.chip, role === r && styles.chipActive]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        role === r && styles.chipTextActive,
                      ]}
                    >
                      {t(`roles.${r}`)}
                    </Text>
                  </Pressable>
                )
              )}
            </View>

            <Text style={styles.label}>{t('members.tierLabel')}</Text>
            <View style={styles.chipRow}>
              {(['REGULAR', 'PATRON', 'YOUTH'] as MembershipTier[]).map((tr) => (
                <Pressable
                  key={tr}
                  onPress={() => setTier(tr)}
                  style={[styles.chip, tier === tr && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      tier === tr && styles.chipTextActive,
                    ]}
                  >
                    {t(`digitalId.tier_${tr}`)}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>{t('login.passwordLabel')}</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              style={styles.input}
              secureTextEntry
              placeholder="Min 6 characters"
            />

            <Text style={styles.label}>{t('registration.confirmPassword')}</Text>
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              style={styles.input}
              secureTextEntry
              placeholder="Re-enter password"
            />

            <Pressable
              onPress={() => void handleRegister()}
              disabled={authLoading}
              style={({ pressed }) => [
                styles.primaryBtn,
                (pressed || authLoading) && styles.pressed,
              ]}
            >
              {authLoading ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <>
                  <Text style={styles.primaryBtnText}>{t('registration.submitBtn')}</Text>
                  <Ionicons name="checkmark-circle-outline" size={19} color={Colors.white} />
                </>
              )}
            </Pressable>

            <View style={styles.loginRow}>
              <Text style={styles.loginPrompt}>{t('registration.hasAccount')}</Text>
              <Pressable onPress={() => navigation.navigate('Login')}>
                <Text style={styles.loginLink}>{t('welcome.signInBtn')}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.ivory },
  scrollContent: { paddingBottom: Spacing.xxxl },
  body: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.slate200,
    ...Shadows.card,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.dangerBg,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  errorText: { ...Typography.caption, color: Colors.danger, flex: 1 },
  label: {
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
    backgroundColor: Colors.ivory,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    ...Typography.body,
    color: Colors.slate900,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: 2 },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 3,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.slate200,
    backgroundColor: Colors.slate100,
  },
  chipActive: { backgroundColor: Colors.emerald700, borderColor: Colors.emerald700 },
  chipText: { ...Typography.caption, color: Colors.slate700 },
  chipTextActive: { color: Colors.white, fontWeight: '700' },
  primaryBtn: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md + 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    ...Shadows.elevated,
  },
  primaryBtnText: { ...Typography.cardTitle, color: Colors.white },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.lg,
  },
  loginPrompt: { ...Typography.caption, color: Colors.slate500 },
  loginLink: { ...Typography.caption, color: Colors.emerald700, fontWeight: '700' },
  pressed: { opacity: 0.88 },
});
