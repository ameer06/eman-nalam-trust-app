import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { isRoutePermitted } from '../config/roleAccess';
import { IslamicHeader } from '../components/IslamicHeader';
import { StatePreviewBar } from '../components/StatePreviewBar';
import { StateViewContainer } from '../components/StateViews';
import { useApp } from '../store/AppContext';
import { useTrustData } from '../store/TrustDataContext';
import { DataViewState } from '../types/domain';
import type { RootStackParamList } from '../navigation/types';

export const CommunityScreen: React.FC = () => {
  const { t } = useTranslation();
  const { user, language } = useApp();
  const { events, toggleEventRsvp } = useTrustData();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [viewState, setViewState] = useState<DataViewState>('ready');

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <IslamicHeader
          title={t('community.title')}
          subtitle={t('community.subtitle')}
        />

        <View style={styles.body}>
          <View style={styles.quickRow}>
            <Pressable
              onPress={() => navigation.navigate('Events')}
              style={({ pressed }) => [styles.quickBtn, pressed && styles.pressed]}
            >
              <Ionicons name="calendar" size={16} color={Colors.emerald800} />
              <Text style={styles.quickBtnText}>{t('modules.events')}</Text>
            </Pressable>
            {isRoutePermitted(user?.role, 'Volunteers') ? (
              <Pressable
                onPress={() => navigation.navigate('Volunteers')}
                style={({ pressed }) => [
                  styles.quickBtn,
                  styles.quickGold,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="hand-left" size={16} color={Colors.gold600} />
                <Text style={[styles.quickBtnText, styles.quickGoldText]}>
                  {t('community.openVolunteerHub')}
                </Text>
              </Pressable>
            ) : null}
          </View>

          <StatePreviewBar value={viewState} onChange={setViewState} />

          <StateViewContainer
            state={viewState}
            onRetry={() => setViewState('ready')}
          >
            <View style={styles.list}>
              {events.map((evt) => (
                <View key={evt.id} style={styles.card}>
                  <View style={styles.tag}>
                    <Text style={styles.tagText}>{evt.type}</Text>
                  </View>
                  <Text style={styles.title}>
                    {language === 'ta' ? evt.titleTa : evt.titleEn}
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

                  <Pressable
                    onPress={() =>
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
                      )
                    }
                    style={({ pressed }) => [
                      styles.rsvpBtn,
                      evt.rsvped && styles.rsvpJoined,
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
                </View>
              ))}
            </View>
          </StateViewContainer>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.ivory,
  },
  scrollContent: {
    paddingBottom: Spacing.xxxl,
  },
  body: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  quickRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.emerald100,
    paddingVertical: Spacing.sm + 3,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.lg,
  },
  quickGold: {
    backgroundColor: Colors.gold100,
    borderWidth: 1,
    borderColor: Colors.gold200,
  },
  quickBtnText: {
    ...Typography.caption,
    color: Colors.emerald800,
    fontWeight: '700',
  },
  quickGoldText: {
    color: Colors.gold600,
  },
  list: {
    gap: Spacing.md,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    ...Shadows.card,
  },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.emerald100,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.pill,
    marginBottom: Spacing.sm,
  },
  tagText: {
    ...Typography.micro,
    color: Colors.emerald800,
  },
  title: {
    ...Typography.cardTitle,
    color: Colors.slate900,
    marginBottom: Spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs + 2,
    marginTop: 4,
  },
  metaText: {
    ...Typography.caption,
    color: Colors.slate500,
  },
  rsvpBtn: {
    marginTop: Spacing.md,
    backgroundColor: Colors.emerald700,
    paddingVertical: Spacing.sm + 3,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  rsvpJoined: {
    backgroundColor: Colors.emerald50,
    borderWidth: 1,
    borderColor: Colors.emerald700,
  },
  rsvpText: {
    ...Typography.caption,
    color: Colors.white,
    fontWeight: '700',
  },
  rsvpTextJoined: {
    color: Colors.emerald800,
  },
  pressed: {
    opacity: 0.88,
  },
});
