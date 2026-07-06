import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { CategoryBreakdownList } from '../features/analytics/CategoryBreakdownList';
import { useAppState } from '../features/app/appContext';
import { colors, radius, spacing, typography } from '../shared/config/theme';
import { AnalyticsModeTabs, type AnalyticsMode } from '../shared/ui/AnalyticsModeTabs';
import { AnimatedNumber } from '../shared/ui/AnimatedNumber';
import { AnimatedProgressBar } from '../shared/ui/AnimatedProgressBar';
import { AppScreen } from '../shared/ui/AppScreen';
import { FadeInView } from '../shared/ui/FadeInView';
import { FocusSplitBar } from '../shared/ui/FocusSplitBar';
import { GlassCard } from '../shared/ui/GlassCard';
import { HourHeatmap } from '../shared/ui/HourHeatmap';
import { InsightTile } from '../shared/ui/InsightTile';
import { Pill } from '../shared/ui/Pill';
import { SectionTitle } from '../shared/ui/SectionTitle';
import { MetricsRow } from '../shared/ui/MetricsRow';
import { StatChip } from '../shared/ui/StatChip';
import { WeekBarChart } from '../shared/ui/WeekBarChart';

function formatDelta(delta: number) {
  if (delta > 0) {
    return `+${delta}%`;
  }
  return `${delta}%`;
}

export function AnalyticsScreen() {
  const { analytics } = useAppState();
  const [mode, setMode] = useState<AnalyticsMode>('day');
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  if (!analytics) {
    return null;
  }

  const { daily, dailyInsights, weekly, previousWeek, weekDelta, todayHourHeatmap, weekHourHeatmap } = analytics;

  const dayMood =
    daily.completionRate >= 80
      ? 'День держится собранно. Потери есть, но контроль высокий.'
      : daily.completionRate >= 50
        ? 'Картина уже читается, но в дне ещё есть ощутимые провалы.'
        : 'Пока день расползается. Есть что возвращать под контроль.';

  const weekMood =
    weekly.completionRate >= 80
      ? 'Неделя идёт ровно — ритм удерживается.'
      : weekly.completionRate >= 50
        ? 'Есть прогресс, но провалы повторяются изо дня в день.'
        : 'Неделя пока рассыпается. Стоит вернуться к базовому ритму.';

  return (
    <AppScreen>
      <FadeInView delay={20}>
        <SectionTitle
          eyebrow="Аналитика"
          title={mode === 'day' ? 'Сегодня' : 'Эта неделя'}
          subtitle={
            mode === 'day'
              ? 'Детальный срез текущего дня: слоты, фокус и активность по часам.'
              : `Сводка за ${weekly.weekLabel}: тренды, сравнение и категории.`
          }
        />
      </FadeInView>

      <FadeInView delay={50}>
        <AnalyticsModeTabs mode={mode} onChange={setMode} />
      </FadeInView>

      {mode === 'day' ? (
        <>
          <FadeInView style={styles.metrics} delay={80} translateY={24}>
            <Animated.View
              style={[
                styles.metricCard,
                {
                  transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.02] }) }],
                },
              ]}
            >
              <GlassCard compact style={styles.metricCardFill}>
                <View style={styles.metricBody}>
                  <AnimatedNumber value={daily.completionRate} suffix="%" style={styles.metricValueCompact} />
                  <Text style={styles.metricLabel} numberOfLines={1}>
                    Закрыто
                  </Text>
                </View>
              </GlassCard>
            </Animated.View>
            <GlassCard compact style={styles.metricCard}>
              <View style={styles.metricBody}>
                <AnimatedNumber value={daily.focusRatio} suffix="%" style={styles.metricValueCompact} />
                <Text style={styles.metricLabel} numberOfLines={1}>
                  Фокус
                </Text>
              </View>
            </GlassCard>
            <GlassCard compact style={styles.metricCard}>
              <View style={styles.metricBody}>
                <AnimatedNumber value={daily.productiveMinutes} suffix="м" style={styles.metricValueCompact} />
                <Text style={styles.metricLabel} numberOfLines={1}>
                  Продуктивно
                </Text>
              </View>
            </GlassCard>
          </FadeInView>

          <FadeInView delay={120} translateY={20}>
            <GlassCard>
              <Text style={styles.summary}>
                Заполнено {daily.filledSlots} из {daily.totalSlots} слотов
              </Text>
              <AnimatedProgressBar progress={daily.completionRate} style={styles.progressTrack} />
              <View style={styles.chipRow}>
                <StatChip value={daily.missedSlots} label="Пропущено" accent={colors.warning} />
                <StatChip value={daily.lostSlots} label="Потеряно" accent={colors.danger} />
                <StatChip value={daily.emptySlots} label="Открыто" accent={colors.textSecondary} />
              </View>
            </GlassCard>
          </FadeInView>

          <FadeInView delay={160} translateY={20}>
            <GlassCard>
              <Text style={styles.blockTitle}>Фокус vs фон</Text>
              <FocusSplitBar
                focusRatio={daily.focusRatio}
                productiveMinutes={daily.productiveMinutes}
                distractedMinutes={daily.distractedMinutes}
              />
            </GlassCard>
          </FadeInView>

          <FadeInView delay={200} translateY={20}>
            <GlassCard>
              <Text style={styles.blockTitle}>Инсайты дня</Text>
              <View style={styles.insightGrid}>
                <InsightTile
                  emoji="🔥"
                  title="Серия"
                  value={`${weekly.streakDays} ${weekly.streakDays === 1 ? 'день' : weekly.streakDays < 5 ? 'дня' : 'дней'}`}
                  hint="Подряд с закрытыми слотами"
                  accent={colors.warning}
                />
                <InsightTile
                  emoji="⏳"
                  title="Осталось"
                  value={`${dailyInsights.slotsRemaining}`}
                  hint="Слотов до конца дня"
                />
                <InsightTile
                  emoji="📉"
                  title="Потери"
                  value={`${dailyInsights.lossRate}%`}
                  hint="Пропущено + потеряно"
                  accent={colors.danger}
                />
                <InsightTile
                  emoji="⚡"
                  title="Пик часа"
                  value={dailyInsights.peakHour ? dailyInsights.peakHour.label : '—'}
                  hint={
                    dailyInsights.peakHour
                      ? `${dailyInsights.peakHour.sessions} слотов в этот час`
                      : 'Пока нет данных'
                  }
                  accent={colors.accent}
                />
              </View>
            </GlassCard>
          </FadeInView>

          <FadeInView delay={240} translateY={20}>
            <GlassCard>
              <Text style={styles.blockTitle}>Состояние дня</Text>
              <Text style={styles.meta}>{dayMood}</Text>
              <View style={styles.moodBar}>
                <View style={[styles.moodSegment, { backgroundColor: colors.danger, opacity: daily.completionRate < 50 ? 1 : 0.25 }]} />
                <View style={[styles.moodSegment, { backgroundColor: colors.warning, opacity: daily.completionRate >= 50 && daily.completionRate < 80 ? 1 : 0.25 }]} />
                <View style={[styles.moodSegment, { backgroundColor: colors.success, opacity: daily.completionRate >= 80 ? 1 : 0.25 }]} />
              </View>
              {dailyInsights.topCategory ? (
                <Text style={styles.metaMuted}>
                  Лидер дня: {dailyInsights.topCategory.title} ({dailyInsights.topCategory.minutes} мин)
                </Text>
              ) : null}
            </GlassCard>
          </FadeInView>

          <FadeInView delay={280}>
            <SectionTitle title="Активность по часам" subtitle="Когда сегодня чаще всего закрывались слоты." />
          </FadeInView>

          <FadeInView delay={310} translateY={18}>
            <GlassCard>
              <HourHeatmap buckets={todayHourHeatmap} />
            </GlassCard>
          </FadeInView>

          <FadeInView delay={340}>
            <SectionTitle title="Категории" subtitle="Куда ушло время сегодня." />
          </FadeInView>

          <CategoryBreakdownList
            items={daily.categoryBreakdown}
            filledSlots={daily.filledSlots}
            emptyMessage="Закрой хотя бы один слот — здесь появится разбивка по активностям."
            baseDelay={370}
          />
        </>
      ) : (
        <>
          <FadeInView delay={80} translateY={20}>
            <GlassCard>
              <View style={styles.weekHeader}>
                <Text style={styles.weekLabel}>{weekly.weekLabel}</Text>
                {weekDelta !== null ? (
                  <Pill
                    label={`${formatDelta(weekDelta)} к прошлой`}
                    color={weekDelta >= 0 ? colors.success : colors.danger}
                    backgroundColor={weekDelta >= 0 ? 'rgba(54,211,153,0.14)' : 'rgba(255,77,94,0.14)'}
                  />
                ) : null}
              </View>
              <Text style={styles.meta}>
                {weekly.activeDays} из {weekly.trackedDays} дней с отметками · среднее {weekly.avgCompletionRate}%
              </Text>
            </GlassCard>
          </FadeInView>

          <FadeInView delay={120} translateY={24}>
            <MetricsRow
              items={[
                { value: weekly.completionRate, suffix: '%', label: 'Закрытие' },
                { value: weekly.filledSlots, label: 'Слотов' },
                { value: weekly.productiveMinutes, suffix: 'м', label: 'Фокус' },
              ]}
            />
          </FadeInView>

          <FadeInView delay={160} translateY={20}>
            <GlassCard>
              <Text style={styles.blockTitle}>Динамика по дням</Text>
              <WeekBarChart points={weekly.dayPoints} />
            </GlassCard>
          </FadeInView>

          <FadeInView delay={200} translateY={20}>
            <GlassCard>
              <Text style={styles.summary}>
                Закрыто {weekly.filledSlots} из {weekly.totalSlots} слотов за неделю
              </Text>
              <AnimatedProgressBar progress={weekly.completionRate} style={styles.progressTrack} />
              <View style={styles.chipRow}>
                <StatChip value={weekly.missedSlots} label="Пропущено" accent={colors.warning} />
                <StatChip value={weekly.lostSlots} label="Потеряно" accent={colors.danger} />
                <StatChip value={`${weekly.focusRatio}%`} label="Фокус" accent={colors.success} />
              </View>
            </GlassCard>
          </FadeInView>

          <FadeInView delay={240} translateY={20}>
            <GlassCard>
              <Text style={styles.blockTitle}>Фокус за неделю</Text>
              <FocusSplitBar
                focusRatio={weekly.focusRatio}
                productiveMinutes={weekly.productiveMinutes}
                distractedMinutes={weekly.distractedMinutes}
              />
            </GlassCard>
          </FadeInView>

          <FadeInView delay={280} translateY={20}>
            <GlassCard>
              <Text style={styles.blockTitle}>Инсайты недели</Text>
              <Text style={styles.meta}>{weekMood}</Text>
              <View style={styles.insightGrid}>
                <InsightTile
                  emoji="🏆"
                  title="Лучший день"
                  value={weekly.bestDay ? `${weekly.bestDay.label} · ${weekly.bestDay.completionRate}%` : '—'}
                  hint="Максимум закрытия"
                  accent={colors.success}
                />
                <InsightTile
                  emoji="📉"
                  title="Слабый день"
                  value={weekly.worstDay ? `${weekly.worstDay.label} · ${weekly.worstDay.completionRate}%` : '—'}
                  hint="Минимум закрытия"
                  accent={colors.warning}
                />
                <InsightTile
                  emoji="🔥"
                  title="Серия"
                  value={`${weekly.streakDays} дн.`}
                  hint="Активных дней подряд"
                  accent={colors.accent}
                />
                <InsightTile
                  emoji="📊"
                  title="Ср. закрытие"
                  value={`${weekly.avgCompletionRate}%`}
                  hint="По дням с отметками"
                />
              </View>
            </GlassCard>
          </FadeInView>

          {previousWeek ? (
            <FadeInView delay={320} translateY={20}>
              <GlassCard>
                <Text style={styles.blockTitle}>Сравнение с прошлой неделей</Text>
                <Text style={styles.metaMuted}>{previousWeek.weekLabel}</Text>
                <View style={styles.compareRow}>
                  <View style={styles.compareItem}>
                    <Text style={styles.compareValue}>{previousWeek.completionRate}%</Text>
                    <Text style={styles.compareLabel}>Закрытие</Text>
                  </View>
                  <View style={styles.compareDivider} />
                  <View style={styles.compareItem}>
                    <Text style={styles.compareValue}>{previousWeek.filledSlots}</Text>
                    <Text style={styles.compareLabel}>Слотов</Text>
                  </View>
                  <View style={styles.compareDivider} />
                  <View style={styles.compareItem}>
                    <Text style={styles.compareValue}>{previousWeek.productiveMinutes}м</Text>
                    <Text style={styles.compareLabel}>Фокус</Text>
                  </View>
                  <View style={styles.compareDivider} />
                  <View style={styles.compareItem}>
                    <Text style={styles.compareValue}>{previousWeek.activeDays}</Text>
                    <Text style={styles.compareLabel}>Дней</Text>
                  </View>
                </View>
              </GlassCard>
            </FadeInView>
          ) : null}

          <FadeInView delay={360}>
            <SectionTitle title="Активность по часам" subtitle="Суммарно за всю неделю в рабочем окне." />
          </FadeInView>

          <FadeInView delay={390} translateY={18}>
            <GlassCard>
              <HourHeatmap buckets={weekHourHeatmap} />
            </GlassCard>
          </FadeInView>

          <FadeInView delay={420}>
            <SectionTitle title="Категории недели" subtitle="Топ активностей за 7 дней." />
          </FadeInView>

          <CategoryBreakdownList
            items={weekly.categoryBreakdown}
            filledSlots={weekly.filledSlots}
            emptyMessage="За эту неделю ещё нет закрытых слотов."
            baseDelay={450}
          />
        </>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  metrics: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'stretch',
  },
  metricCard: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
  },
  metricCardFill: {
    flex: 1,
  },
  metricBody: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
    width: '100%',
  },
  metricValueCompact: {
    color: colors.textPrimary,
    ...typography.h2,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    textAlign: 'center',
  },
  metricLabel: {
    color: colors.textSecondary,
    ...typography.caption,
    fontSize: 11,
    textAlign: 'center',
  },
  summary: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  meta: {
    color: colors.textSecondary,
    ...typography.body,
  },
  metaMuted: {
    color: colors.textMuted,
    ...typography.caption,
  },
  blockTitle: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  progressTrack: {
    marginTop: spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  moodBar: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: spacing.sm,
  },
  moodSegment: {
    flex: 1,
    height: 6,
    borderRadius: radius.pill,
  },
  insightGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  weekHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  weekLabel: {
    color: colors.textPrimary,
    ...typography.h2,
  },
  compareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  compareItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  compareValue: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '800',
  },
  compareLabel: {
    color: colors.textMuted,
    ...typography.caption,
  },
  compareDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.border,
  },
});