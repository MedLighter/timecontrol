import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, typography } from '../config/theme';

type Props = {
  focusRatio: number;
  productiveMinutes: number;
  distractedMinutes: number;
};

export function FocusSplitBar({ focusRatio, productiveMinutes, distractedMinutes }: Props) {
  const total = productiveMinutes + distractedMinutes;
  const focusWidth = total === 0 ? 50 : focusRatio;
  const distractWidth = total === 0 ? 50 : 100 - focusRatio;

  return (
    <View style={styles.wrap}>
      <View style={styles.labels}>
        <Text style={styles.focusLabel}>Фокус {productiveMinutes}м</Text>
        <Text style={styles.distractLabel}>Фон {distractedMinutes}м</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.focus, { width: `${focusWidth}%` }]} />
        <View style={[styles.distract, { width: `${distractWidth}%` }]} />
      </View>
      <Text style={styles.ratio}>{focusRatio}% времени — продуктивные активности</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  focusLabel: {
    color: colors.success,
    ...typography.caption,
    fontWeight: '700',
  },
  distractLabel: {
    color: colors.textSecondary,
    ...typography.caption,
    fontWeight: '600',
  },
  track: {
    flexDirection: 'row',
    height: 10,
    borderRadius: radius.pill,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
  },
  focus: {
    backgroundColor: colors.success,
  },
  distract: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  ratio: {
    color: colors.textMuted,
    ...typography.caption,
  },
});