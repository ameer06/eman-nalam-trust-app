import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { useApp } from '../store/AppContext';
import { useTrustData } from '../store/TrustDataContext';
import { mobileApiClient } from '../services/apiClient';

export const SettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const {
    user,
    backendMode,
    setBackendMode,
    showStateTester,
    setShowStateTester,
    language,
    setLanguage,
    notificationPrefs,
    toggleNotificationPref,
    signOut,
  } = useApp();
  const { dataSource, refreshAll } = useTrustData();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>{t('settings.title')}</Text>
      <Text style={styles.subtitle}>{t('settings.subtitle')}</Text>

      {/* Language Selection */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t('profile.languagePref')}</Text>
        <View style={styles.langRow}>
          <Pressable
            onPress={() => setLanguage('en')}
            style={[styles.langBtn, language === 'en' && styles.langBtnActive]}
          >
            <Text
              style={[
                styles.langText,
                language === 'en' && styles.langTextActive,
              ]}
            >
              {t('common.english')}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setLanguage('ta')}
            style={[styles.langBtn, language === 'ta' && styles.langBtnActive]}
          >
            <Text
              style={[
                styles.langText,
                language === 'ta' && styles.langTextActive,
              ]}
            >
              {t('common.tamil')}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Notification Preferences */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t('settings.notificationsTitle')}</Text>

        <View style={styles.switchRow}>
          <View style={styles.switchInfo}>
            <Text style={styles.switchLabel}>{t('settings.prefSubs')}</Text>
            <Text style={styles.switchSub}>{t('settings.prefSubsDesc')}</Text>
          </View>
          <Switch
            value={notificationPrefs.subscriptions}
            onValueChange={() => toggleNotificationPref('subscriptions')}
            trackColor={{ false: Colors.slate300, true: Colors.emerald600 }}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.switchRow}>
          <View style={styles.switchInfo}>
            <Text style={styles.switchLabel}>{t('settings.prefWelfare')}</Text>
            <Text style={styles.switchSub}>{t('settings.prefWelfareDesc')}</Text>
          </View>
          <Switch
            value={notificationPrefs.welfare}
            onValueChange={() => toggleNotificationPref('welfare')}
            trackColor={{ false: Colors.slate300, true: Colors.emerald600 }}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.switchRow}>
          <View style={styles.switchInfo}>
            <Text style={styles.switchLabel}>{t('settings.prefEvents')}</Text>
            <Text style={styles.switchSub}>{t('settings.prefEventsDesc')}</Text>
          </View>
          <Switch
            value={notificationPrefs.events}
            onValueChange={() => toggleNotificationPref('events')}
            trackColor={{ false: Colors.slate300, true: Colors.emerald600 }}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.switchRow}>
          <View style={styles.switchInfo}>
            <Text style={styles.switchLabel}>{t('settings.stateTesterTitle')}</Text>
            <Text style={styles.switchSub}>{t('settings.stateTesterDesc')}</Text>
          </View>
          <Switch
            value={showStateTester}
            onValueChange={setShowStateTester}
            trackColor={{ false: Colors.slate300, true: Colors.emerald600 }}
          />
        </View>
      </View>

      {/* Prototype & About */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t('settings.aboutTitle')}</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('profile.prototypeInfo')}</Text>
          <Text style={styles.infoVal}>
            {dataSource === 'LIVE'
              ? t('settings.modeLive')
              : dataSource === 'FALLBACK'
              ? t('sync.fallbackActive')
              : t('settings.modePrototype')}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('sync.endpointLabel')}</Text>
          <Text style={styles.infoVal}>{mobileApiClient.baseUrl}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.langRow}>
          <Pressable
            onPress={() => setBackendMode('MOCK')}
            style={[styles.langBtn, backendMode === 'MOCK' && styles.langBtnActive]}
          >
            <Text
              style={[
                styles.langText,
                backendMode === 'MOCK' && styles.langTextActive,
              ]}
            >
              {t('sync.modeMockBtn')}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setBackendMode('LIVE');
              void refreshAll();
            }}
            style={[styles.langBtn, backendMode === 'LIVE' && styles.langBtnActive]}
          >
            <Text
              style={[
                styles.langText,
                backendMode === 'LIVE' && styles.langTextActive,
              ]}
            >
              {t('sync.modeLiveBtn')}
            </Text>
          </Pressable>
        </View>
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('settings.currentAccount')}</Text>
          <Text style={styles.infoVal}>{user?.membershipCode ?? '—'}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('settings.versionLabel')}</Text>
          <Text style={styles.infoVal}>1.0.0 (Expo SDK 58)</Text>
        </View>
      </View>

      <Pressable
        onPress={signOut}
        style={({ pressed }) => [styles.signOutBtn, pressed && styles.pressed]}
      >
        <Ionicons name="log-out-outline" size={18} color={Colors.danger} />
        <Text style={styles.signOutText}>{t('common.signOut')}</Text>
      </Pressable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.ivory },
  content: { padding: Spacing.xl, paddingBottom: Spacing.xxxl, gap: Spacing.lg },
  title: { ...Typography.screenTitle, color: Colors.slate900 },
  subtitle: { ...Typography.body, color: Colors.slate500, marginTop: -Spacing.md },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    ...Shadows.card,
  },
  cardTitle: {
    ...Typography.cardTitle,
    color: Colors.slate900,
    marginBottom: Spacing.md,
  },
  langRow: { flexDirection: 'row', gap: Spacing.md },
  langBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.slate200,
    alignItems: 'center',
    backgroundColor: Colors.slate100,
  },
  langBtnActive: { borderColor: Colors.emerald700, backgroundColor: Colors.emerald50 },
  langText: { ...Typography.cardTitle, color: Colors.slate700 },
  langTextActive: { color: Colors.emerald800 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  switchInfo: { flex: 1 },
  switchLabel: { ...Typography.body, fontWeight: '600', color: Colors.slate900 },
  switchSub: { ...Typography.caption, color: Colors.slate500, marginTop: 2 },
  divider: { height: 1, backgroundColor: Colors.slate100, marginVertical: Spacing.xs },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    gap: Spacing.md,
  },
  infoLabel: { ...Typography.body, color: Colors.slate500 },
  infoVal: { ...Typography.caption, fontWeight: '700', color: Colors.emerald800 },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.dangerBg,
    borderWidth: 1,
    borderColor: '#F5D0CD',
    borderRadius: Radius.lg,
    paddingVertical: Spacing.lg,
  },
  signOutText: { ...Typography.cardTitle, color: Colors.danger },
  pressed: { opacity: 0.88 },
});
