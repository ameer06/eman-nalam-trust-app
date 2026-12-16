import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { IslamicHeader } from '../components/IslamicHeader';
import { useApp } from '../store/AppContext';
import { UserRole } from '../types/domain';

const ROLE_OPTIONS: {
  role: UserRole;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { role: 'MEMBER', icon: 'person-circle-outline' },
  { role: 'ADMIN', icon: 'shield-checkmark-outline' },
  { role: 'DONOR', icon: 'heart-outline' },
  { role: 'BENEFICIARY', icon: 'hand-right-outline' },
  { role: 'VOLUNTEER', icon: 'people-outline' },
];

export const RoleAuthScreen: React.FC = () => {
  const { t } = useTranslation();
  const { signInAsRole } = useApp();
  const [selectedRole, setSelectedRole] = useState<UserRole>('MEMBER');

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <IslamicHeader
          showGreeting
          title={`${t('brand.name')} • ${t('brand.tamilName')}`}
          subtitle={t('brand.trustName')}
        />

        <View style={styles.body}>
          <Text style={styles.sectionTitle}>{t('auth.welcomeTitle')}</Text>
          <Text style={styles.sectionSubtitle}>{t('auth.welcomeSubtitle')}</Text>

          <Text style={styles.groupLabel}>{t('auth.selectRole')}</Text>

          <View style={styles.roleList}>
            {ROLE_OPTIONS.map((item) => {
              const isSelected = selectedRole === item.role;
              return (
                <Pressable
                  key={item.role}
                  onPress={() => setSelectedRole(item.role)}
                  style={({ pressed }) => [
                    styles.roleCard,
                    isSelected && styles.roleCardSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.iconWrap,
                      isSelected && styles.iconWrapSelected,
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={22}
                      color={isSelected ? Colors.white : Colors.emerald700}
                    />
                  </View>
                  <View style={styles.roleTextWrap}>
                    <Text style={styles.roleTitle}>{t(`roles.${item.role}`)}</Text>
                    <Text style={styles.roleDesc}>{t(`roles.${item.role}_desc`)}</Text>
                  </View>
                  <Ionicons
                    name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={isSelected ? Colors.emerald700 : Colors.slate300}
                  />
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={() => signInAsRole(selectedRole)}
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
          >
            <Text style={styles.primaryBtnText}>
              {t('auth.continueAs', { role: t(`roles.${selectedRole}`) })}
            </Text>
            <Ionicons name="arrow-forward" size={18} color={Colors.white} />
          </Pressable>

          <View style={styles.noticeBox}>
            <Ionicons name="information-circle-outline" size={18} color={Colors.gold600} />
            <Text style={styles.noticeText}>{t('auth.demoNotice')}</Text>
          </View>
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
    paddingTop: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.screenTitle,
    color: Colors.slate900,
  },
  sectionSubtitle: {
    ...Typography.body,
    color: Colors.slate500,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  groupLabel: {
    ...Typography.micro,
    color: Colors.emerald800,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing.md,
  },
  roleList: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.slate200,
    gap: Spacing.md,
    ...Shadows.card,
  },
  roleCardSelected: {
    borderColor: Colors.emerald700,
    backgroundColor: Colors.emerald50,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.emerald100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapSelected: {
    backgroundColor: Colors.emerald700,
  },
  roleTextWrap: {
    flex: 1,
  },
  roleTitle: {
    ...Typography.cardTitle,
    color: Colors.slate900,
  },
  roleDesc: {
    ...Typography.caption,
    color: Colors.slate500,
    marginTop: 2,
  },
  primaryBtn: {
    backgroundColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    ...Shadows.elevated,
  },
  primaryBtnText: {
    ...Typography.cardTitle,
    color: Colors.white,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.gold100,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.gold200,
    padding: Spacing.md,
    marginTop: Spacing.lg,
  },
  noticeText: {
    ...Typography.caption,
    color: Colors.slate700,
    flex: 1,
  },
  pressed: {
    opacity: 0.9,
  },
});
