import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../constants/theme';
import { useApp } from '../store/AppContext';

export const LanguageToggle: React.FC<{ variant?: 'light' | 'dark' }> = ({
  variant = 'dark',
}) => {
  const { language, toggleLanguage } = useApp();
  const isLight = variant === 'light';

  return (
    <Pressable
      onPress={toggleLanguage}
      style={({ pressed }) => [
        styles.pill,
        isLight ? styles.pillLight : styles.pillDark,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel="Switch language between English and Tamil"
    >
      <Ionicons
        name="language-outline"
        size={15}
        color={isLight ? Colors.emerald800 : Colors.gold200}
      />
      <Text style={[styles.text, isLight ? styles.textLight : styles.textDark]}>
        {language === 'en' ? 'தமிழ்' : 'EN'}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  pillDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderColor: 'rgba(239, 224, 185, 0.45)',
  },
  pillLight: {
    backgroundColor: Colors.emerald50,
    borderColor: Colors.emerald100,
  },
  text: {
    ...Typography.caption,
    fontWeight: '700',
  },
  textDark: {
    color: Colors.white,
  },
  textLight: {
    color: Colors.emerald800,
  },
  pressed: {
    opacity: 0.8,
  },
});
