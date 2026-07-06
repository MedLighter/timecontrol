import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../../shared/config/theme';
import type { CategoryBreakdownItem } from '../../shared/types/models';
import { AnimatedNumber } from '../../shared/ui/AnimatedNumber';
import { FadeInView } from '../../shared/ui/FadeInView';
import { GlassCard } from '../../shared/ui/GlassCard';

type Props = {
  items: CategoryBreakdownItem[];
  filledSlots: number;
  emptyMessage: string;
  baseDelay?: number;
};

export function CategoryBreakdownList({ items, filledSlots, emptyMessage, baseDelay = 260 }: Props) {
  const maxMinutes = Math.max(...items.map((item) => item.minutes), 1);

  if (items.length === 0) {
    return (
      <FadeInView delay={baseDelay}>
        <GlassCard>
          <Text style={styles.emptyTitle}>Пока нет данных</Text>
          <Text style={styles.meta}>{emptyMessage}</Text>
        </GlassCard>
      </FadeInView>
    );
  }

  return items.map((item, index) => {
    const share = filledSlots === 0 ? 0 : Math.round((item.sessions / filledSlots) * 100);
    const barWidth = Math.round((item.minutes / maxMinutes) * 100);

    return (
      <FadeInView key={item.categoryId} delay={Math.min(baseDelay + index * 40, 520)} translateY={28} scaleFrom={0.96}>
        <GlassCard>
          <View style={styles.row}>
            <View style={[styles.colorDot, { backgroundColor: item.color }]} />
            <View style={styles.copy}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.meta}>
                {item.sessions} слотов · {share}% · {item.minutes} мин
              </Text>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${barWidth}%`, backgroundColor: item.color }]} />
              </View>
            </View>
            <AnimatedNumber value={item.minutes} suffix="м" style={styles.minutes} />
          </View>
        </GlassCard>
      </FadeInView>
    );
  });
}

const styles = StyleSheet.create({
  emptyTitle: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  meta: {
    color: colors.textSecondary,
    ...typography.body,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  track: {
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
    marginTop: 4,
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  minutes: {
    color: colors.textPrimary,
    ...typography.h2,
  },
});