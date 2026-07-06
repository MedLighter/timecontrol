import AsyncStorage from '@react-native-async-storage/async-storage';
import { addDays, addMinutes, set } from 'date-fns';

import { buildAnalyticsBundle, buildDailyStats } from './analytics';
import { buildCategoryUsageCounts, sortCategoriesByUsage } from './categoryPopularity';

import { defaultCategories } from '../../entities/activity/defaultCategories';
import { defaultDayGoalTemplate } from '../../entities/dayGoal/defaultDayGoal';
import { defaultSettings } from '../../entities/settings/defaultSettings';
import {
  createDefaultValues,
  mergeDayGoalValues,
  migrateLegacyDayGoals,
  normalizeDayGoalTemplate,
  resolveDayGoalFromDay,
} from './dayGoals';
import type {
  ActivityCategory,
  AppSettings,
  AppSnapshot,
  DailyStats,
  DayGoalDay,
  DayGoalTemplate,
  TimeSlot,
} from '../types/models';
import { formatSlotTime, getCheckInSlot, getDayKey, getSlotStatus } from './time';

const STORAGE_KEYS = {
  categories: 'timecontrol.categories',
  settings: 'timecontrol.settings',
  slots: 'timecontrol.slots',
  dayGoalTemplate: 'timecontrol.dayGoalTemplate',
  dayGoalDays: 'timecontrol.dayGoalDays',
} as const;

let categoriesCache: ActivityCategory[] | null = null;
let settingsCache: AppSettings | null = null;
let slotsCache: TimeSlot[] | null = null;
let storeLoaded = false;
let slotsDirty = false;
let settingsDirty = false;
let categoriesDirty = false;
let categoryUsageCountsCache: Map<string, number> | null = null;
let dayGoalDaysCache: Record<string, DayGoalDay> | null = null;
let dayGoalDaysDirty = false;

function parseJson<T>(value: string | null, fallback: T): T {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

async function saveJson(key: string, value: unknown) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export function clearStoreCache() {
  categoriesCache = null;
  settingsCache = null;
  slotsCache = null;
  storeLoaded = false;
  slotsDirty = false;
  settingsDirty = false;
  categoriesDirty = false;
  categoryUsageCountsCache = null;
  dayGoalDaysCache = null;
  dayGoalDaysDirty = false;
}

function invalidateCategoryUsageCounts() {
  categoryUsageCountsCache = null;
}

function getCategoryUsageCounts() {
  if (!categoryUsageCountsCache) {
    categoryUsageCountsCache = buildCategoryUsageCounts(slotsCache ?? []);
  }

  return categoryUsageCountsCache;
}

function getCategoriesSortedByUsage() {
  ensureCategoriesInMemory();
  return sortCategoriesByUsage(categoriesCache!, getCategoryUsageCounts());
}

async function persistCategoriesIfNeeded() {
  if (!categoriesDirty || !categoriesCache) {
    return;
  }

  await saveJson(STORAGE_KEYS.categories, categoriesCache);
  categoriesDirty = false;
}

async function persistSlotsIfNeeded() {
  if (!slotsDirty || !slotsCache) {
    return;
  }

  await saveJson(STORAGE_KEYS.slots, slotsCache);
  slotsDirty = false;
}

async function persistSettingsIfNeeded() {
  if (!settingsDirty || !settingsCache) {
    return;
  }

  await saveJson(STORAGE_KEYS.settings, settingsCache);
  settingsDirty = false;
}

async function persistDayGoalDaysIfNeeded() {
  if (!dayGoalDaysDirty || !dayGoalDaysCache) {
    return;
  }

  await saveJson(STORAGE_KEYS.dayGoalDays, dayGoalDaysCache);
  dayGoalDaysDirty = false;
}

function ensureDayGoalInMemory() {
  if (!dayGoalDaysCache) {
    dayGoalDaysCache = {};
  }
}

function getDayGoalsMapInMemory() {
  ensureDayGoalInMemory();

  const result: Record<string, ReturnType<typeof resolveDayGoalFromDay>> = {};
  for (const day of Object.values(dayGoalDaysCache!)) {
    result[day.dayKey] = resolveDayGoalFromDay(day);
  }

  return result;
}

async function loadStore() {
  if (storeLoaded) {
    return;
  }

  const [categoriesRaw, settingsRaw, slotsRaw, dayGoalTemplateRaw, dayGoalDaysRaw] = await Promise.all([
    AsyncStorage.getItem(STORAGE_KEYS.categories),
    AsyncStorage.getItem(STORAGE_KEYS.settings),
    AsyncStorage.getItem(STORAGE_KEYS.slots),
    AsyncStorage.getItem(STORAGE_KEYS.dayGoalTemplate),
    AsyncStorage.getItem(STORAGE_KEYS.dayGoalDays),
  ]);

  const parsedCategories = parseJson<ActivityCategory[]>(categoriesRaw, []);
  categoriesCache = parsedCategories.length > 0 ? parsedCategories : defaultCategories;
  if (parsedCategories.length === 0) {
    await saveJson(STORAGE_KEYS.categories, categoriesCache);
  }

  const parsedSettings = parseJson<AppSettings>(settingsRaw, defaultSettings);
  settingsCache = { ...defaultSettings, ...parsedSettings };

  slotsCache = parseJson<TimeSlot[]>(slotsRaw, []);
  const legacyTemplate = parseJson<DayGoalTemplate | null>(dayGoalTemplateRaw, null);
  const rawDays = parseJson<Record<string, DayGoalDay>>(dayGoalDaysRaw, {});
  const needsMigration =
    legacyTemplate !== null ||
    Object.values(rawDays).some((day) => !day.title || !day.items || day.items.length === 0);
  dayGoalDaysCache = migrateLegacyDayGoals(legacyTemplate, rawDays);
  if (needsMigration) {
    dayGoalDaysDirty = true;
  }
  invalidateCategoryUsageCounts();
  storeLoaded = true;
}

function ensureCategoriesInMemory() {
  if (!categoriesCache || categoriesCache.length === 0) {
    categoriesCache = defaultCategories;
  }
}

function generateSlotsForDateInMemory(date: Date, settings: AppSettings) {
  if (!slotsCache) {
    slotsCache = [];
  }

  const dayKey = getDayKey(date);
  const daySlots = slotsCache.filter((slot) => getDayKey(new Date(slot.startAt)) === dayKey);

  if (daySlots.length > 0) {
    return daySlots.sort((a, b) => a.startAt.localeCompare(b.startAt));
  }

  const start = set(date, {
    hours: settings.startHour,
    minutes: 0,
    seconds: 0,
    milliseconds: 0,
  });
  const finish = set(date, {
    hours: settings.endHour,
    minutes: 0,
    seconds: 0,
    milliseconds: 0,
  });

  const generated: TimeSlot[] = [];
  let cursor = start;

  while (cursor < finish) {
    const endAt = addMinutes(cursor, settings.slotDurationMinutes);
    if (endAt > finish) {
      break;
    }

    generated.push({
      id: `${dayKey}-${formatSlotTime(cursor.toISOString(), endAt.toISOString())}`,
      startAt: cursor.toISOString(),
      endAt: endAt.toISOString(),
      status: 'empty',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    cursor = endAt;
  }

  slotsCache.push(...generated);
  slotsDirty = true;
  return generated.sort((a, b) => a.startAt.localeCompare(b.startAt));
}

function refreshTodayStatusesInMemory(settings: AppSettings, now = new Date()) {
  if (!slotsCache) {
    return;
  }

  const todayKey = getDayKey(now);
  slotsCache = slotsCache.map((slot) => {
    if (getDayKey(new Date(slot.startAt)) !== todayKey) {
      return slot;
    }

    return {
      ...slot,
      status: getSlotStatus(slot, settings.slotDurationMinutes, now),
    };
  });
}

function getTodaySlotsInMemory(settings: AppSettings, now = new Date()) {
  ensureCategoriesInMemory();
  generateSlotsForDateInMemory(now, settings);
  refreshTodayStatusesInMemory(settings, now);

  const todayKey = getDayKey(now);
  return (slotsCache ?? [])
    .filter((slot) => getDayKey(new Date(slot.startAt)) === todayKey)
    .map((slot) => ({
      ...slot,
      status: getSlotStatus(slot, settings.slotDurationMinutes, now),
    }))
    .sort((a, b) => a.startAt.localeCompare(b.startAt));
}

function getTomorrowSlotsInMemory(settings: AppSettings) {
  const tomorrow = addDays(new Date(), 1);
  return generateSlotsForDateInMemory(tomorrow, settings).sort((a, b) => a.startAt.localeCompare(b.startAt));
}

function buildSnapshotFromMemory(now = new Date()): AppSnapshot {
  const settings = settingsCache!;
  const categories = getCategoriesSortedByUsage();
  const todaySlots = getTodaySlotsInMemory(settings, now);
  const tomorrowSlots = getTomorrowSlotsInMemory(settings);
  const pendingSlot = getCheckInSlot(todaySlots, settings.slotDurationMinutes, now);
  const analytics = buildAnalyticsBundle(settings, categories, slotsCache ?? [], now);

  return {
    settings,
    categories,
    todaySlots,
    tomorrowSlots,
    pendingSlot,
    stats: analytics.daily,
    analytics,
    dayFinished: todaySlots.length > 0 && todaySlots.every((slot) => slot.status === 'filled'),
    dayGoals: getDayGoalsMapInMemory(),
  };
}

export async function getCategories() {
  await loadStore();
  ensureCategoriesInMemory();
  return categoriesCache!;
}

export async function getSettings() {
  await loadStore();
  return settingsCache!;
}

export async function updateSettings(patch: Partial<AppSettings>) {
  await loadStore();
  settingsCache = { ...settingsCache!, ...patch };
  settingsDirty = true;
  await persistSettingsIfNeeded();
  return settingsCache;
}

export async function getAllSlots() {
  await loadStore();
  return slotsCache ?? [];
}

async function saveSlots(slots: TimeSlot[]) {
  slotsCache = slots;
  slotsDirty = true;
  invalidateCategoryUsageCounts();
  await persistSlotsIfNeeded();
}

export async function ensureTodayData() {
  await loadStore();
  const snapshot = buildSnapshotFromMemory();
  await persistSlotsIfNeeded();
  return {
    settings: snapshot.settings,
    todaySlots: snapshot.todaySlots,
    tomorrowSlots: snapshot.tomorrowSlots,
  };
}

export async function getTodaySlots() {
  const { todaySlots } = await ensureTodayData();
  return todaySlots;
}

export async function getTomorrowSlots() {
  const { tomorrowSlots } = await ensureTodayData();
  return tomorrowSlots;
}

export async function updateSlot(slotId: string, patch: Partial<TimeSlot>) {
  await loadStore();
  const settings = settingsCache!;
  const now = new Date();

  slotsCache = (slotsCache ?? []).map((slot) =>
    slot.id === slotId
      ? {
          ...slot,
          ...patch,
          status: patch.categoryId ? 'filled' : getSlotStatus({ ...slot, ...patch }, settings.slotDurationMinutes, now),
          updatedAt: now.toISOString(),
        }
      : slot,
  );
  slotsDirty = true;
  invalidateCategoryUsageCounts();
  await persistSlotsIfNeeded();

  return buildSnapshotFromMemory(now);
}

export async function getCurrentPendingSlot() {
  await loadStore();
  const settings = settingsCache!;
  const todaySlots = getTodaySlotsInMemory(settings);
  return getCheckInSlot(todaySlots, settings.slotDurationMinutes);
}

export type CategoryInput = {
  title: string;
  icon: string;
  color: string;
  isProductive: boolean;
};

export async function createCategory(input: CategoryInput) {
  await loadStore();
  ensureCategoriesInMemory();

  const category: ActivityCategory = {
    id: `custom-${Date.now()}`,
    title: input.title.trim(),
    icon: input.icon,
    color: input.color,
    isProductive: input.isProductive,
    isDefault: false,
  };

  categoriesCache = [...categoriesCache!, category];
  categoriesDirty = true;
  await persistCategoriesIfNeeded();

  return buildSnapshotFromMemory();
}

export async function updateCategory(categoryId: string, patch: Partial<CategoryInput>) {
  await loadStore();
  ensureCategoriesInMemory();

  categoriesCache = categoriesCache!.map((category) =>
    category.id === categoryId
      ? {
          ...category,
          ...patch,
          title: patch.title !== undefined ? patch.title.trim() : category.title,
        }
      : category,
  );
  categoriesDirty = true;
  await persistCategoriesIfNeeded();

  return buildSnapshotFromMemory();
}

export async function deleteCategory(categoryId: string) {
  await loadStore();
  ensureCategoriesInMemory();

  const settings = settingsCache!;
  const now = new Date();

  categoriesCache = categoriesCache!.filter((category) => category.id !== categoryId);
  categoriesDirty = true;

  slotsCache = (slotsCache ?? []).map((slot) => {
    if (slot.categoryId !== categoryId) {
      return slot;
    }

    const cleared = { ...slot, categoryId: undefined, note: slot.note };
    return {
      ...cleared,
      status: getSlotStatus(cleared, settings.slotDurationMinutes, now),
      updatedAt: now.toISOString(),
    };
  });
  slotsDirty = true;
  invalidateCategoryUsageCounts();

  await Promise.all([persistCategoriesIfNeeded(), persistSlotsIfNeeded()]);

  return buildSnapshotFromMemory(now);
}

export async function createDayGoal(dayKey: string, template: DayGoalTemplate = defaultDayGoalTemplate) {
  await loadStore();
  ensureDayGoalInMemory();

  if (dayGoalDaysCache![dayKey]) {
    return buildSnapshotFromMemory();
  }

  const normalized = normalizeDayGoalTemplate(template);
  const now = new Date().toISOString();
  dayGoalDaysCache![dayKey] = {
    dayKey,
    title: normalized.title,
    items: normalized.items,
    values: createDefaultValues(normalized),
    createdAt: now,
    updatedAt: now,
  };
  dayGoalDaysDirty = true;
  await persistDayGoalDaysIfNeeded();

  return buildSnapshotFromMemory();
}

export async function updateDayGoalForDay(dayKey: string, template: DayGoalTemplate) {
  await loadStore();
  ensureDayGoalInMemory();

  const existing = dayGoalDaysCache![dayKey];
  if (!existing) {
    return createDayGoal(dayKey, template);
  }

  const normalized = normalizeDayGoalTemplate(template);
  const now = new Date().toISOString();
  dayGoalDaysCache![dayKey] = {
    ...existing,
    title: normalized.title,
    items: normalized.items,
    values: mergeDayGoalValues(normalized, existing.values),
    updatedAt: now,
  };
  dayGoalDaysDirty = true;
  await persistDayGoalDaysIfNeeded();

  return buildSnapshotFromMemory();
}

export async function updateDayGoalItemValue(
  itemId: string,
  patch: { checked?: boolean; value?: number },
  dayKey: string,
) {
  await loadStore();
  ensureDayGoalInMemory();

  const existing = dayGoalDaysCache![dayKey];
  if (!existing) {
    return buildSnapshotFromMemory();
  }

  const now = new Date().toISOString();
  const nextValues = existing.values.map((entry) => {
    if (entry.id !== itemId) {
      return entry;
    }

    return {
      ...entry,
      ...(patch.checked !== undefined ? { checked: patch.checked } : {}),
      ...(patch.value !== undefined ? { value: patch.value } : {}),
    };
  });

  dayGoalDaysCache![dayKey] = {
    ...existing,
    values: nextValues,
    updatedAt: now,
  };
  dayGoalDaysDirty = true;
  await persistDayGoalDaysIfNeeded();

  return buildSnapshotFromMemory();
}

export async function getDailyStats(date: Date): Promise<DailyStats> {
  await loadStore();
  return buildDailyStats(date, settingsCache!, categoriesCache!, slotsCache ?? []);
}

export async function completeOnboarding() {
  await loadStore();
  ensureCategoriesInMemory();
  generateSlotsForDateInMemory(new Date(), settingsCache!);
  settingsCache = { ...settingsCache!, onboardingCompleted: true };
  settingsDirty = true;
  await Promise.all([persistSettingsIfNeeded(), persistSlotsIfNeeded()]);
  return settingsCache;
}

export async function resetAllData() {
  clearStoreCache();
  await Promise.all(Object.values(STORAGE_KEYS).map((key) => AsyncStorage.removeItem(key)));
}

export async function getAppSnapshot(): Promise<AppSnapshot> {
  await loadStore();
  const snapshot = buildSnapshotFromMemory();
  await Promise.all([persistSlotsIfNeeded(), persistDayGoalDaysIfNeeded()]);
  return snapshot;
}