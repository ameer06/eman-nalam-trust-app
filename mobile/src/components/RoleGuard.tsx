import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { isRoutePermitted, ProtectedRouteName } from '../config/roleAccess';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';

interface RoleGuardProps {
  route: ProtectedRouteName;
  children: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ route, children }) => {
  const { t } = useTranslation();
  const { user } = useApp();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  if (!user || !isRoutePermitted(user.role, route)) {
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <Ionicons name="lock-closed" size={28} color={Colors.danger} />
          </View>
          <Text style={styles.title}>{t('guard.restrictedTitle')}</Text>
          <Text style={styles.subtitle}>
            {t('guard.restrictedBody', {
              role: user ? t(`roles.${user.role}`) : t('guard.guest'),
            })}
          </Text>
          <Pressable
            onPress={() => navigation.navigate('MainTabs')}
            style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
          >
            <Ionicons name="home-outline" size={17} color={Colors.white} />
            <Text style={styles.btnText}>{t('guard.backToHome')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return <>{children}</>;
};

export function withRoleGuard<P extends object>(
  route: ProtectedRouteName,
  Component: React.ComponentType<P>
): React.FC<P> {
  const Guarded: React.FC<P> = (props) => (
    <RoleGuard route={route}>
      <Component {...props} />
    </RoleGuard>
  );
  return Guarded;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.ivory,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.slate200,
    ...Shadows.card,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: Radius.pill,
    backgroundColor: Colors.dangerBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.screenTitle,
    color: Colors.slate900,
    textAlign: 'center',
  },
  subtitle: {
    ...Typography.body,
    color: Colors.slate500,
    textAlign: 'center',
    marginTop: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.emerald700,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
  },
  btnText: {
    ...Typography.cardTitle,
    color: Colors.white,
  },
  pressed: {
    opacity: 0.88,
  },
});
