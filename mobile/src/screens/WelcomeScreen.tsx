import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { IslamicHeader } from '../components/IslamicHeader';
import type { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();

  const highlights: {
    icon: keyof typeof Ionicons.glyphMap;
    titleKey: string;
    descKey: string;
  }[] = [
    {
      icon: 'qr-code-outline',
      titleKey: 'welcome.feat1Title',
      descKey: 'welcome.feat1Desc',
    },
    {
      icon: 'heart-outline',
      titleKey: 'welcome.feat2Title',
      descKey: 'welcome.feat2Desc',
    },
    {
      icon: 'medkit-outline',
      titleKey: 'welcome.feat3Title',
      descKey: 'welcome.feat3Desc',
    },
  ];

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
          <Text style={styles.heading}>{t('welcome.headline')}</Text>
          <Text style={styles.subhead}>{t('welcome.subheadline')}</Text>

          <View style={styles.featureList}>
            {highlights.map((item) => (
              <View key={item.titleKey} style={styles.featureCard}>
                <View style={styles.iconBox}>
                  <Ionicons name={item.icon} size={22} color={Colors.emerald700} />
                </View>
                <View style={styles.featureText}>
                  <Text style={styles.featureTitle}>{t(item.titleKey)}</Text>
                  <Text style={styles.featureDesc}>{t(item.descKey)}</Text>
                </View>
              </View>
            ))}
          </View>

          <Pressable
            onPress={() => navigation.navigate('Login')}
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
          >
            <Ionicons name="log-in-outline" size={20} color={Colors.white} />
            <Text style={styles.primaryBtnText}>{t('welcome.signInBtn')}</Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('Registration')}
            style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
          >
            <Ionicons name="person-add-outline" size={19} color={Colors.emerald800} />
            <Text style={styles.secondaryBtnText}>{t('welcome.registerBtn')}</Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('RolePreview')}
            style={({ pressed }) => [styles.goldBtn, pressed && styles.pressed]}
          >
            <Ionicons name="sparkles-outline" size={18} color={Colors.gold600} />
            <Text style={styles.goldBtnText}>{t('welcome.rolePreviewBtn')}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.ivory },
  scrollContent: { paddingBottom: Spacing.xxxl },
  body: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl },
  heading: { ...Typography.screenTitle, color: Colors.slate900 },
  subhead: {
    ...Typography.body,
    color: Colors.slate500,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  featureList: { gap: Spacing.md, marginBottom: Spacing.xxl },
  featureCard: {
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
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.emerald50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.emerald100,
  },
  featureText: { flex: 1 },
  featureTitle: { ...Typography.cardTitle, color: Colors.slate900 },
  featureDesc: { ...Typography.caption, color: Colors.slate500, marginTop: 2 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.elevated,
  },
  primaryBtnText: { ...Typography.cardTitle, color: Colors.white },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.emerald700,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md + 2,
    marginBottom: Spacing.md,
  },
  secondaryBtnText: { ...Typography.cardTitle, color: Colors.emerald800 },
  goldBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.gold100,
    borderWidth: 1,
    borderColor: Colors.gold500,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md + 2,
  },
  goldBtnText: { ...Typography.caption, color: Colors.gold600, fontWeight: '700' },
  pressed: { opacity: 0.88 },
});
