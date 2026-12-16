import React, { useMemo, useState } from 'react';
import {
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
import { useResponsive } from '../constants/responsive';
import { ROLE_ACCESS_POLICY } from '../config/roleAccess';
import { CORE_MODULES } from '../data/mockProfiles';
import { IslamicHeader } from '../components/IslamicHeader';
import { EmptyState } from '../components/StateViews';
import { AnimatedPressable } from '../components/TabMotion';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';

export const ServicesScreen: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useApp();
  const { horizontalPad, cardGap } = useResponsive();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [search, setSearch] = useState('');

  const permittedModules = useMemo(() => {
    const role = user?.role ?? 'MEMBER';
    const allowedIds = ROLE_ACCESS_POLICY[role].permittedModuleIds;
    const base = CORE_MODULES.filter((mod) => allowedIds.includes(mod.id));
    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter((mod) => {
      const title = t(mod.titleKey).toLowerCase();
      const sub = t(mod.subtitleKey).toLowerCase();
      return title.includes(q) || sub.includes(q) || mod.id.includes(q);
    });
  }, [user?.role, search, t]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <IslamicHeader
          title={t('services.title')}
          subtitle={t('roleDash.permittedModules', {
            role: user ? t(`roles.${user.role}`) : '',
          })}
        />

        <View style={[styles.body, { paddingHorizontal: horizontalPad }]}>
          {/* Search Box to find any module immediately */}
          <View style={styles.searchWrap}>
            <Ionicons name="search-outline" size={18} color={Colors.slate500} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder={t('services.searchPlaceholder')}
              placeholderTextColor={Colors.slate500}
              style={styles.searchInput}
            />
            {search ? (
              <Pressable onPress={() => setSearch('')} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={Colors.slate500} />
              </Pressable>
            ) : null}
          </View>

          {permittedModules.length === 0 ? (
            <EmptyState icon="search-outline" />
          ) : (
            <View style={[styles.grid, { rowGap: cardGap }]}>
              {permittedModules.map((mod) => (
                <AnimatedPressable
                  key={mod.id}
                  onPress={() => navigation.navigate(mod.routeName)}
                  style={styles.card}
                >
                  <View style={styles.cardTop}>
                    <View
                      style={[
                        styles.iconCircle,
                        mod.id === 'ai-assistant' && styles.aiIconCircle,
                      ]}
                    >
                      <Ionicons
                        name={mod.icon as keyof typeof Ionicons.glyphMap}
                        size={21}
                        color={
                          mod.id === 'ai-assistant'
                            ? Colors.gold600
                            : Colors.emerald700
                        }
                      />
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color={Colors.slate300}
                    />
                  </View>
                  <Text style={styles.title} numberOfLines={2}>
                    {t(mod.titleKey)}
                  </Text>
                  <Text style={styles.subtitle} numberOfLines={2}>
                    {t(mod.subtitleKey)}
                  </Text>
                </AnimatedPressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.ivory },
  scrollContent: { paddingBottom: Spacing.xxxl },
  body: { paddingTop: Spacing.md },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.slate900,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: '48.2%',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md + 2,
    borderWidth: 1,
    borderColor: Colors.slate200,
    minHeight: 132,
    justifyContent: 'space-between',
    ...Shadows.card,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.emerald50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiIconCircle: {
    backgroundColor: Colors.gold100,
  },
  title: {
    ...Typography.cardTitle,
    fontSize: 14,
    color: Colors.slate900,
    marginBottom: 4,
  },
  subtitle: {
    ...Typography.micro,
    fontWeight: '500',
    color: Colors.slate500,
    lineHeight: 15,
  },
});
