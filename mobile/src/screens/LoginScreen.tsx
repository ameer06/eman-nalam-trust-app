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
import {
  authenticateDemoAccount,
  DEMO_LOGIN_ACCOUNTS,
  isValidEmail,
} from '../services/mockAuthService';
import { mobileApiClient } from '../services/apiClient';
import { useApp } from '../store/AppContext';
import type { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const {
    registeredUsers,
    backendMode,
    authLoading,
    setBackendMode,
    signInAsRole,
    signInWithProfile,
    signInWithBackend,
  } = useApp();

  const [identifier, setIdentifier] = useState('yusuf.m@example.org');
  const [password, setPassword] = useState('demo1234');
  const [hidePassword, setHidePassword] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (backendMode === 'LIVE') {
      if (!isValidEmail(identifier) || !password.trim()) {
        setError(t('login.invalidIdentifier'));
        return;
      }
      setError(null);
      try {
        await signInWithBackend(identifier, password);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to sign in');
      }
      return;
    }

    const result = authenticateDemoAccount(identifier, password, registeredUsers);
    if (!result.ok) {
      setError(t(result.errorKey));
      return;
    }
    setError(null);
    signInWithProfile(result.profile);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <IslamicHeader
          title={t('login.title')}
          subtitle={t('login.subtitle')}
        />

        <View style={styles.body}>
          <View style={styles.card}>
            <View style={styles.modeRow}>
              <Text style={styles.modeLabel}>{t('sync.modeLabel')}</Text>
              <View style={styles.modeToggleGroup}>
                <Pressable
                  onPress={() => {
                    setBackendMode('MOCK');
                    setError(null);
                  }}
                  style={[
                    styles.modeChip,
                    backendMode === 'MOCK' && styles.modeChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.modeChipText,
                      backendMode === 'MOCK' && styles.modeChipTextActive,
                    ]}
                  >
                    {t('sync.modeMockBtn')}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setBackendMode('LIVE');
                    setError(null);
                  }}
                  style={[
                    styles.modeChip,
                    backendMode === 'LIVE' && styles.modeChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.modeChipText,
                      backendMode === 'LIVE' && styles.modeChipTextActive,
                    ]}
                  >
                    {t('sync.modeLiveBtn')}
                  </Text>
                </Pressable>
              </View>
            </View>
            {backendMode === 'LIVE' ? (
              <Text style={styles.endpointHint}>
                {t('sync.endpointLabel')}: {mobileApiClient.baseUrl}
              </Text>
            ) : null}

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
                      <Text style={styles.fallbackLink}>
                        {t('sync.useDemoMode')}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            ) : null}

            <Text style={styles.label}>{t('login.identifierLabel')}</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={18} color={Colors.slate500} />
              <TextInput
                value={identifier}
                onChangeText={(val) => {
                  setIdentifier(val);
                  if (error) setError(null);
                }}
                style={styles.input}
                placeholder={t('login.identifierPlaceholder')}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <Text style={styles.label}>{t('login.passwordLabel')}</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={18} color={Colors.slate500} />
              <TextInput
                value={password}
                onChangeText={(val) => {
                  setPassword(val);
                  if (error) setError(null);
                }}
                style={styles.input}
                secureTextEntry={hidePassword}
                placeholder="demo1234"
              />
              <Pressable onPress={() => setHidePassword((prev) => !prev)}>
                <Ionicons
                  name={hidePassword ? 'eye-outline' : 'eye-off-outline'}
                  size={19}
                  color={Colors.slate500}
                />
              </Pressable>
            </View>

            <Pressable
              onPress={() => void handleLogin()}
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
                  <Text style={styles.primaryBtnText}>{t('login.submitBtn')}</Text>
                  <Ionicons name="arrow-forward" size={18} color={Colors.white} />
                </>
              )}
            </Pressable>

            <View style={styles.registerRow}>
              <Text style={styles.registerPrompt}>{t('login.noAccount')}</Text>
              <Pressable onPress={() => navigation.navigate('Registration')}>
                <Text style={styles.registerLink}>{t('login.createAccount')}</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.quickCard}>
            <Text style={styles.quickTitle}>{t('login.quickDemoTitle')}</Text>
            <Text style={styles.quickHint}>{t('login.quickDemoHint')}</Text>
            <View style={styles.demoList}>
              {DEMO_LOGIN_ACCOUNTS.map((acc) => (
                <View key={acc.role} style={styles.demoRow}>
                  <View style={styles.demoInfo}>
                    <Text style={styles.demoRole}>{t(`roles.${acc.role}`)}</Text>
                    <Text style={styles.demoMeta}>
                      {acc.email} • {acc.memberCode}
                    </Text>
                  </View>
                  <View style={styles.demoBtns}>
                    <Pressable
                      onPress={() => {
                        setIdentifier(acc.email);
                        setPassword(acc.demoPasscodeHint);
                        setError(null);
                      }}
                      style={styles.fillBtn}
                    >
                      <Text style={styles.fillBtnText}>{t('login.fillBtn')}</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => signInAsRole(acc.role)}
                      style={styles.instantBtn}
                    >
                      <Text style={styles.instantBtnText}>
                        {t('login.instantBtn')}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ))}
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
  body: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl, gap: Spacing.lg },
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
    marginBottom: Spacing.xs,
    marginTop: Spacing.md,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.slate200,
    borderRadius: Radius.md,
    backgroundColor: Colors.ivory,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
  },
  input: { flex: 1, ...Typography.body, color: Colors.slate900 },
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
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.lg,
  },
  registerPrompt: { ...Typography.caption, color: Colors.slate500 },
  registerLink: { ...Typography.caption, color: Colors.emerald700, fontWeight: '700' },
  quickCard: {
    backgroundColor: Colors.gold100,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.gold200,
  },
  quickTitle: {
    ...Typography.cardTitle,
    color: Colors.emerald900,
  },
  quickHint: {
    ...Typography.caption,
    color: Colors.gold600,
    marginTop: 2,
    marginBottom: Spacing.md,
  },
  demoList: { gap: Spacing.sm },
  demoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.gold200,
    gap: Spacing.sm,
  },
  demoInfo: { flex: 1 },
  demoRole: { ...Typography.caption, color: Colors.slate900, fontWeight: '700' },
  demoMeta: { ...Typography.micro, color: Colors.slate500, marginTop: 2 },
  demoBtns: { flexDirection: 'row', gap: Spacing.xs },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
    flexWrap: 'wrap',
  },
  modeLabel: { ...Typography.caption, color: Colors.slate700, fontWeight: '700' },
  modeToggleGroup: { flexDirection: 'row', gap: Spacing.xs },
  modeChip: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.slate200,
    backgroundColor: Colors.slate100,
  },
  modeChipActive: {
    backgroundColor: Colors.emerald700,
    borderColor: Colors.emerald700,
  },
  modeChipText: { ...Typography.micro, color: Colors.slate700 },
  modeChipTextActive: { color: Colors.white, fontWeight: '700' },
  endpointHint: {
    ...Typography.micro,
    color: Colors.slate500,
    marginBottom: Spacing.sm,
  },
  fallbackLink: {
    ...Typography.micro,
    color: Colors.emerald700,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  fillBtn: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.slate300,
    backgroundColor: Colors.slate100,
  },
  fillBtnText: { ...Typography.micro, color: Colors.slate700 },
  instantBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
    backgroundColor: Colors.emerald700,
  },
  instantBtnText: { ...Typography.micro, color: Colors.white },
  pressed: { opacity: 0.88 },
});
