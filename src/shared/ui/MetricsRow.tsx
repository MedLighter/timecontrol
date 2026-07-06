import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, typography } from '../config/theme';
import { AnimatedNumber } from './AnimatedNumber';
import { GlassCard } from './GlassCard';

export type MetricItem = {
  value: number;
  suffix?: string;
  label: string;
};

type Props = {
  items: MetricItem[];
};

export function MetricsRow({ items }: Props) {
  return (
    <GlassCard compact>
      <View style={styles.row}>
        {items.map((item, index) => (
          <Fragment key={item.label}>
            {index > 0 ? <View style={styles.divider} /> : null}
            <View style={styles.col}>
              <AnimatedNumber value={item.value} suffix={item.suffix ?? ''} style={styles.value} />
              <Text style={styles.label} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
          </Fragment>
        ))}
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  col: {
    flex: 1,
    flexBasis: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    minWidth: 0,
    gap: 4,
  },
  divider: {
    width: 1,
    backgroundColor: colors.border,
    alignSelf: 'stretch',
  },
  value: {
    color: colors.textPrimary,
    ...typography.h2,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    textAlign: 'center',
  },
  label: {
    color: colors.textSecondary,
    ...typography.caption,
    fontSize: 11,
    textAlign: 'center',
  },
});