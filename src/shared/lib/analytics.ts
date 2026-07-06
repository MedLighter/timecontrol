import {
  eachDayOfInterval,
  endOfDay,
  endOfWeek,
  format,
  isSameDay,
  parseISO,
  startOfWeek,
  subDays,
  subWeeks,
} from 'date-fns';
import { ru } from 'date-fns/locale';

import type {
  ActivityCategory,
  AnalyticsBundle,
  AppSettings,
  CategoryBreakdownItem,
  DailyInsights,
  DailyStats,
  DayPoint,
  HourBucket,
  TimeSlot,
  WeeklyStats,
} from '../types/models';
import { getSlotStatus } from './time';

function getEvaluationNow(date: Date, now: Date) {
  return isSameDay(date, now) ? now : endOfDay(date);
}

function mapDaySlots(
  date: Date,
  settings: AppSettings,
  slots: TimeSlot[],
  now: Date,
): TimeSlot[] {
  const evaluationNow = getEvaluationNow(date, now);

  return slots
    .filter((slot) => isSameDay(parseISO(slot.startAt), date))
    .map((slot) => ({
      ...slot,
      status: getSlotStatus(slot, settings.slotDurationMinutes, evaluationNow),
    }));
}

function buildCategoryBreakdown(
  daySlots: TimeSlot[],
  settings: AppSettings,
  categories: ActivityCategory[],
): CategoryBreakdownItem[] {
  return daySlots
    .filter((slot) => slot.categoryId)
    .reduce<CategoryBreakdownItem[]>((acc, slot) => {
      const category = categories.find((item) => item.id === slot.categoryId);
      if (!category) {
        return acc;
      }

      const existing = acc.find((item) => item.categoryId === category.id);
      if (existing) {
        existing.minutes += settings.slotDurationMinutes;
        existing.sessions += 1;
        return acc;
      }

      acc.push({
        categoryId: category.id,
        title: category.title,
        color: category.color,
        minutes: settings.slotDurationMinutes,
        sessions: 1,
      });
      return acc;
    }, [])
    .sort((a, b) => b.minutes - a.minutes);
}

export function buildDailyStats(
  date: Date,
  settings: AppSettings,
  categories: ActivityCategory[],
  slots: TimeSlot[],
  now = new Date(),
): DailyStats {
  const daySlots = mapDaySlots(date, settings, slots, now);
  const categoryBreakdown = buildCategoryBreakdown(daySlots, settings, categories);

  const productiveIds = new Set(categories.filter((item) => item.isProductive).map((item) => item.id));
  const productiveMinutes = daySlots.reduce((total, slot) => {
    if (slot.categoryId && productiveIds.has(slot.categoryId)) {
      return total + settings.slotDurationMinutes;
    }
    return total;
  }, 0);

  const filledSlots = daySlots.filter((slot) => slot.status === 'filled').length;
  const missedSlots = daySlots.filter((slot) => slot.status === 'missed').length;
  const lostSlots = daySlots.filter((slot) => slot.status === 'lost').length;
  const emptySlots = daySlots.filter((slot) => slot.status === 'empty').length;
  const totalSlots = daySlots.length;
  const trackedMinutes = filledSlots * settings.slotDurationMinutes;

  return {
    totalSlots,
    filledSlots,
    missedSlots,
    lostSlots,
    emptySlots,
    productiveMinutes,
    distractedMinutes: trackedMinutes - productiveMinutes,
    completionRate: totalSlots === 0 ? 0 : Math.round((filledSlots / totalSlots) * 100),
    focusRatio: trackedMinutes === 0 ? 0 : Math.round((productiveMinutes / trackedMinutes) * 100),
    categoryBreakdown,
  };
}

function buildDayPoint(date: Date, settings: AppSettings, categories: ActivityCategory[], slots: TimeSlot[], now: Date): DayPoint {
  const stats = buildDailyStats(date, settings, categories, slots, now);

  return {
    dateKey: format(date, 'yyyy-MM-dd'),
    label: format(date, 'EEEEEE', { locale: ru }),
    shortLabel: format(date, 'd'),
    isToday: isSameDay(date, now),
    completionRate: stats.completionRate,
    filledSlots: stats.filledSlots,
    totalSlots: stats.totalSlots,
    productiveMinutes: stats.productiveMinutes,
    missedSlots: stats.missedSlots,
    lostSlots: stats.lostSlots,
    hasData: stats.totalSlots > 0,
  };
}

function mergeCategoryBreakdowns(
  items: CategoryBreakdownItem[],
  settings: AppSettings,
): CategoryBreakdownItem[] {
  const map = new Map<string, CategoryBreakdownItem>();

  for (const item of items) {
    const existing = map.get(item.categoryId);
    if (existing) {
      existing.minutes += item.minutes;
      existing.sessions += item.sessions;
      continue;
    }
    map.set(item.categoryId, { ...item });
  }

  return [...map.values()].sort((a, b) => b.minutes - a.minutes);
}

function buildWeeklyStats(
  weekStart: Date,
  weekEnd: Date,
  settings: AppSettings,
  categories: ActivityCategory[],
  slots: TimeSlot[],
  now: Date,
): WeeklyStats {
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
  const dayPoints = days.map((day) => buildDayPoint(day, settings, categories, slots, now));

  let totalSlots = 0;
  let filledSlots = 0;
  let missedSlots = 0;
  let lostSlots = 0;
  let emptySlots = 0;
  let productiveMinutes = 0;
  let distractedMinutes = 0;
  let trackedDays = 0;
  let activeDays = 0;
  const breakdownParts: CategoryBreakdownItem[] = [];

  for (const day of days) {
    const stats = buildDailyStats(day, settings, categories, slots, now);
    if (stats.totalSlots === 0) {
      continue;
    }

    trackedDays += 1;
    totalSlots += stats.totalSlots;
    filledSlots += stats.filledSlots;
    missedSlots += stats.missedSlots;
    lostSlots += stats.lostSlots;
    emptySlots += stats.emptySlots;
    productiveMinutes += stats.productiveMinutes;
    distractedMinutes += stats.distractedMinutes;
    breakdownParts.push(...stats.categoryBreakdown);

    if (stats.filledSlots > 0) {
      activeDays += 1;
    }
  }

  const ratedDays = dayPoints.filter((point) => point.hasData && point.filledSlots > 0);
  const avgCompletionRate =
    ratedDays.length === 0
      ? 0
      : Math.round(ratedDays.reduce((sum, point) => sum + point.completionRate, 0) / ratedDays.length);

  const bestDay =
    ratedDays.length === 0
      ? null
      : ratedDays.reduce((best, point) => (point.completionRate > best.completionRate ? point : best));

  const worstDay =
    ratedDays.length === 0
      ? null
      : ratedDays.reduce((worst, point) => (point.completionRate < worst.completionRate ? point : worst));

  const trackedMinutes = filledSlots * settings.slotDurationMinutes;

  return {
    weekStart: format(weekStart, 'yyyy-MM-dd'),
    weekEnd: format(weekEnd, 'yyyy-MM-dd'),
    weekLabel: `${format(weekStart, 'd MMM', { locale: ru })} — ${format(weekEnd, 'd MMM', { locale: ru })}`,
    totalSlots,
    filledSlots,
    missedSlots,
    lostSlots,
    emptySlots,
    completionRate: totalSlots === 0 ? 0 : Math.round((filledSlots / totalSlots) * 100),
    productiveMinutes,
    distractedMinutes,
    focusRatio: trackedMinutes === 0 ? 0 : Math.round((productiveMinutes / trackedMinutes) * 100),
    trackedDays,
    activeDays,
    avgCompletionRate,
    bestDay: bestDay
      ? { dateKey: bestDay.dateKey, label: format(parseISO(`${bestDay.dateKey}T12:00:00`), 'EEEEEE', { locale: ru }), completionRate: bestDay.completionRate }
      : null,
    worstDay: worstDay
      ? { dateKey: worstDay.dateKey, label: format(parseISO(`${worstDay.dateKey}T12:00:00`), 'EEEEEE', { locale: ru }), completionRate: worstDay.completionRate }
      : null,
    dayPoints,
    categoryBreakdown: mergeCategoryBreakdowns(breakdownParts, settings),
    streakDays: computeStreakDays(settings, categories, slots, now),
  };
}

function computeStreakDays(
  settings: AppSettings,
  categories: ActivityCategory[],
  slots: TimeSlot[],
  now: Date,
): number {
  let streak = 0;
  let cursor = new Date(now);

  while (true) {
    const stats = buildDailyStats(cursor, settings, categories, slots, now);
    if (stats.filledSlots === 0) {
      break;
    }
    streak += 1;
    cursor = subDays(cursor, 1);
  }

  return streak;
}

function buildHourHeatmap(
  rangeSlots: TimeSlot[],
  settings: AppSettings,
  categories: ActivityCategory[],
  startHour: number,
  endHour: number,
): HourBucket[] {
  const productiveIds = new Set(categories.filter((item) => item.isProductive).map((item) => item.id));
  const buckets: HourBucket[] = [];

  for (let hour = startHour; hour < endHour; hour += 1) {
    const hourSlots = rangeSlots.filter((slot) => {
      if (!slot.categoryId) {
        return false;
      }
      return parseISO(slot.startAt).getHours() === hour;
    });

    buckets.push({
      hour,
      label: `${hour}:00`,
      sessions: hourSlots.length,
      productiveSessions: hourSlots.filter((slot) => slot.categoryId && productiveIds.has(slot.categoryId)).length,
      minutes: hourSlots.length * settings.slotDurationMinutes,
    });
  }

  return buckets;
}

function buildDailyInsights(
  date: Date,
  settings: AppSettings,
  categories: ActivityCategory[],
  slots: TimeSlot[],
  now: Date,
): DailyInsights {
  const daySlots = mapDaySlots(date, settings, slots, now);
  const stats = buildDailyStats(date, settings, categories, slots, now);
  const heatmap = buildHourHeatmap(
    daySlots.filter((slot) => slot.categoryId),
    settings,
    categories,
    settings.startHour,
    settings.endHour,
  );

  const peakHour =
    heatmap.length === 0
      ? null
      : heatmap.reduce((best, bucket) => (bucket.sessions > best.sessions ? bucket : best), heatmap[0]);

  const activeHours = heatmap.filter((bucket) => bucket.sessions > 0).length;
  const slotsRemaining = daySlots.filter((slot) => slot.status === 'empty' || slot.status === 'missed').length;
  const lossRate = stats.filledSlots + stats.missedSlots + stats.lostSlots === 0
    ? 0
    : Math.round(((stats.missedSlots + stats.lostSlots) / (stats.missedSlots + stats.lostSlots + stats.filledSlots)) * 100);

  return {
    peakHour: peakHour && peakHour.sessions > 0 ? peakHour : null,
    topCategory: stats.categoryBreakdown[0] ?? null,
    slotsRemaining,
    avgSlotsPerActiveHour: activeHours === 0 ? 0 : Math.round((stats.filledSlots / activeHours) * 10) / 10,
    lossRate,
  };
}

export function buildAnalyticsBundle(
  settings: AppSettings,
  categories: ActivityCategory[],
  slots: TimeSlot[],
  now = new Date(),
): AnalyticsBundle {
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
  const prevWeekStart = subWeeks(weekStart, 1);
  const prevWeekEnd = subWeeks(weekEnd, 1);

  const daily = buildDailyStats(now, settings, categories, slots, now);
  const dailyInsights = buildDailyInsights(now, settings, categories, slots, now);
  const weekly = buildWeeklyStats(weekStart, weekEnd, settings, categories, slots, now);
  const previousWeekFull = buildWeeklyStats(prevWeekStart, prevWeekEnd, settings, categories, slots, now);

  const previousWeek =
    previousWeekFull.filledSlots === 0
      ? null
      : {
          weekLabel: previousWeekFull.weekLabel,
          completionRate: previousWeekFull.completionRate,
          filledSlots: previousWeekFull.filledSlots,
          productiveMinutes: previousWeekFull.productiveMinutes,
          activeDays: previousWeekFull.activeDays,
        };

  const weekDelta =
    previousWeek === null ? null : weekly.completionRate - previousWeek.completionRate;

  const weekSlots = slots.filter((slot) => {
    const date = parseISO(slot.startAt);
    return date >= weekStart && date <= endOfDay(weekEnd);
  });

  const todaySlots = mapDaySlots(now, settings, slots, now).filter((slot) => slot.categoryId);

  return {
    daily,
    dailyInsights,
    weekly,
    previousWeek,
    weekDelta,
    todayHourHeatmap: buildHourHeatmap(
      todaySlots,
      settings,
      categories,
      settings.startHour,
      settings.endHour,
    ),
    weekHourHeatmap: buildHourHeatmap(
      weekSlots.filter((slot) => slot.categoryId),
      settings,
      categories,
      settings.startHour,
      settings.endHour,
    ),
  };
}