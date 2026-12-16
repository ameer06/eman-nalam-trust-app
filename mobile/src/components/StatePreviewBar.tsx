import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Spacing, Typography } from '../constants/theme';
import { useApp } from '../store/AppContext';
import { DataViewState } from '../types/domain';

interface StatePreviewBarProps {
  value: DataViewState;
  onChange: (next: DataViewState) => void;
}

const STATES: { key: DataViewState; labelKey: string }[] = [
  { key: 'ready', labelKey: 'common.stateReady' },
  { key: 'loading', labelKey: 'common.stateLoading' },
  { key: 'empty', labelKey: 'common.stateEmpty' },
  { key: 'error', labelKey: 'common.stateError' },
];

export const StatePreviewBar: React.FC<StatePreviewBarProps> = ({ value, onChange }) => {
  const { t } = useTranslation();
  const { showStateTester } = useApp();

  if (!showStateTester) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{t('common.previewState')}:</Text>
      <View style={styles.row}>
        {STATES.map((item) => {
          const active = value === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => onChange(item.key)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {t(item.labelKey)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.slate200,
    marginBottom: Spacing.md,
  },
  label: {
    ...Typography.micro,
    color: Colors.slate500,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
    backgroundColor: Colors.slate100,
  },
  chipActive: {
    backgroundColor: Colors.emerald700,
  },
  chipText: {
    ...Typography.caption,
    color: Colors.slate700,
  },
  chipTextActive: {
    color: Colors.white,
    fontWeight: '700',
  },
});
