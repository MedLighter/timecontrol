import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, typography } from '../config/theme';
import type { DayPoint } from '../types/models';

type Props = {
  points: DayPoint[];
};

export function WeekBarChart({ points }: Props) {
  const maxRate = Math.max(...points.map((point) => point.completionRate), 1);

  return (
    <View style={styles.wrap}>
      {points.map((point) => {
        const height = point.hasData ? Math.max((point.completionRate / maxRate) * 100, 8) : 6;
        const barColor = !point.hasData
          ? colors.surfaceMuted
          : point.completionRate >= 80
            ? colors.success
            : point.completionRate >= 50
              ? colors.warning
              : colors.danger;

        return (
          <View key={point.dateKey} style={styles.column}>
            <Text style={styles.rate}>{point.hasData ? `${point.completionRate}%` : '—'}</Text>
            <View style={styles.track}>
              <View
                style={[
                  styles.bar,
                  {
                    height: `${height}%`,
                    backgroundColor: barColor,
                    opacity: point.hasData ? 1 : 0.35,
                  },
                ]}
              />
            </View>
            <Text style={[styles.day, point.isToday && styles.dayToday]}>{point.label}</Text>
            <Text style={styles.date}>{point.shortLabel}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    minHeight: 148,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  rate: {
    color: colors.textMuted,
    ...typography.caption,
    fontSize: 10,
    fontWeight: '600',
  },
  track: {
    width: '100%',
    height: 96,
    borderRadius: radius.sm,
    backgroundColor: 'rgba(255,255,255,0.04)',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  bar: {
    width: '100%',
    borderTopLeftRadius: radius.sm,
    borderTopRightRadius: radius.sm,
  },
  day: {
    color: colors.textSecondary,
    ...typography.caption,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  dayToday: {
    color: colors.accent,
  },
  date: {
    color: colors.textMuted,
    fontSize: 10,
    lineHeight: 12,
  },
});