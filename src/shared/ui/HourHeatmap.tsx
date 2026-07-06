import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, typography } from '../config/theme';
import type { HourBucket } from '../types/models';

type Props = {
  buckets: HourBucket[];
  title?: string;
};

export function HourHeatmap({ buckets, title }: Props) {
  const maxSessions = Math.max(...buckets.map((bucket) => bucket.sessions), 1);

  if (buckets.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrap}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      <View style={styles.grid}>
        {buckets.map((bucket) => {
          const intensity = bucket.sessions / maxSessions;
          const backgroundColor =
            bucket.sessions === 0
              ? colors.surfaceMuted
              : `rgba(77,141,255,${0.12 + intensity * 0.55})`;

          return (
            <View key={bucket.hour} style={styles.cellWrap}>
              <View style={[styles.cell, { backgroundColor, borderColor: bucket.sessions > 0 ? 'rgba(130,180,255,0.25)' : colors.border }]}>
                <Text style={[styles.cellValue, bucket.sessions > 0 && styles.cellValueActive]}>
                  {bucket.sessions > 0 ? bucket.sessions : '·'}
                </Text>
              </View>
              <Text style={styles.hourLabel}>{bucket.hour}</Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.legend}>Число — закрытых слотов в этот час</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  title: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cellWrap: {
    width: '11.5%',
    alignItems: 'center',
    gap: 3,
  },
  cell: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellValue: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  cellValueActive: {
    color: colors.textPrimary,
  },
  hourLabel: {
    color: colors.textMuted,
    fontSize: 9,
    lineHeight: 11,
  },
  legend: {
    color: colors.textMuted,
    ...typography.caption,
  },
});