import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, typography } from '../config/theme';

type Props = {
  emoji: string;
  title: string;
  value: string;
  hint?: string;
  accent?: string;
};

export function InsightTile({ emoji, title, value, hint, accent = colors.textPrimary }: Props) {
  return (
    <View style={styles.tile}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={[styles.value, { color: accent }]}>{value}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minWidth: '46%',
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  emoji: {
    fontSize: 20,
    lineHeight: 24,
  },
  title: {
    color: colors.textSecondary,
    ...typography.caption,
    fontWeight: '600',
  },
  value: {
    ...typography.body,
    fontWeight: '800',
  },
  hint: {
    color: colors.textMuted,
    ...typography.caption,
  },
});