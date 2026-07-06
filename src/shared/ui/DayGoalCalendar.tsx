import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { ru } from 'date-fns/locale';
import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getDayKey } from '../lib/time';
import { colors, radius, spacing, typography } from '../config/theme';
import { GlassCard } from './GlassCard';

const WEEKDAY_LABELS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

type Props = {
  selectedDayKey: string;
  goalDayKeys: string[];
  onSelectDayKey: (dayKey: string) => void;
};

export function DayGoalCalendar({ selectedDayKey, goalDayKeys, onSelectDayKey }: Props) {
  const selectedDate = useMemo(() => parseISO(`${selectedDayKey}T12:00:00`), [selectedDayKey]);
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(selectedDate));

  const goalDaySet = useMemo(() => new Set(goalDayKeys), [goalDayKeys]);

  const monthDays = useMemo(() => {
    const monthStart = startOfMonth(visibleMonth);
    const monthEnd = endOfMonth(visibleMonth);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

    return eachDayOfInterval({ start: gridStart, end: gridEnd });
  }, [visibleMonth]);

  const shiftMonth = (delta: number) => {
    setVisibleMonth((current) => addMonths(current, delta));
  };

  return (
    <GlassCard compact>
      <View style={styles.header}>
        <Pressable onPress={() => shiftMonth(-1)} hitSlop={10} style={styles.navButton}>
          <Text style={styles.navButtonText}>‹</Text>
        </Pressable>
        <Text style={styles.monthLabel}>{format(visibleMonth, 'LLLL yyyy', { locale: ru })}</Text>
        <Pressable onPress={() => shiftMonth(1)} hitSlop={10} style={styles.navButton}>
          <Text style={styles.navButtonText}>›</Text>
        </Pressable>
      </View>

      <View style={styles.weekdays}>
        {WEEKDAY_LABELS.map((label) => (
          <Text key={label} style={styles.weekday}>
            {label}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {monthDays.map((day) => {
          const dayKey = getDayKey(day);
          const selected = dayKey === selectedDayKey;
          const hasGoal = goalDaySet.has(dayKey);
          const inMonth = isSameMonth(day, visibleMonth);
          const today = isToday(day);

          return (
            <Pressable
              key={dayKey}
              onPress={() => {
                void Haptics.selectionAsync();
                onSelectDayKey(dayKey);
              }}
              style={({ pressed }) => [
                styles.dayCell,
                !inMonth && styles.dayCellOutside,
                selected && styles.dayCellSelected,
                pressed && styles.dayCellPressed,
              ]}
            >
              <View style={[styles.dayBubble, today && styles.dayBubbleToday]}>
                <Text
                  style={[
                    styles.dayLabel,
                    !inMonth && styles.dayLabelOutside,
                    selected && styles.dayLabelSelected,
                    today && !selected && styles.dayLabelToday,
                  ]}
                >
                  {format(day, 'd')}
                </Text>
              </View>
              {hasGoal ? <View style={[styles.goalDot, selected && styles.goalDotSelected]} /> : <View style={styles.dotSpacer} />}
            </Pressable>
          );
        })}
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  navButton: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  navButtonText: {
    color: colors.textPrimary,
    fontSize: 22,
    lineHeight: 24,
    fontWeight: '600',
  },
  monthLabel: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  weekdays: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    color: colors.textMuted,
    ...typography.caption,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: `${100 / 7}%`,
    alignItems: 'center',
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  dayCellOutside: {
    opacity: 0.45,
  },
  dayCellSelected: {
    backgroundColor: 'rgba(77,141,255,0.14)',
  },
  dayCellPressed: {
    opacity: 0.8,
  },
  dayBubble: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBubbleToday: {
    borderWidth: 1,
    borderColor: colors.orbit,
  },
  dayLabel: {
    color: colors.textPrimary,
    ...typography.caption,
    fontWeight: '600',
  },
  dayLabelOutside: {
    color: colors.textMuted,
  },
  dayLabelSelected: {
    color: colors.accent,
    fontWeight: '800',
  },
  dayLabelToday: {
    color: colors.star,
  },
  goalDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 2,
    backgroundColor: colors.accent,
  },
  goalDotSelected: {
    backgroundColor: colors.star,
  },
  dotSpacer: {
    width: 5,
    height: 5,
    marginTop: 2,
  },
});