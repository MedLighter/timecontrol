import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, typography } from '../config/theme';

type Props = {
  value: number | string;
  label: string;
  accent?: string;
};

export function StatChip({ value, label, accent = colors.textPrimary }: Props) {
  return (
    <View style={styles.chip}>
      <Text style={[styles.value, { color: accent }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 2,
  },
  value: {
    ...typography.h2,
    fontWeight: '800',
  },
  label: {
    color: colors.textSecondary,
    ...typography.caption,
    textAlign: 'center',
  },
});