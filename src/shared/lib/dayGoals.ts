import { defaultDayGoalTemplate } from '../../entities/dayGoal/defaultDayGoal';
import type {
  DayGoalDay,
  DayGoalItemTemplate,
  DayGoalItemValue,
  DayGoalTemplate,
  ResolvedDayGoal,
  ResolvedDayGoalItem,
} from '../types/models';

const DEFAULT_SLIDER_MIN = 0;
const DEFAULT_SLIDER_MAX = 10;
const DEFAULT_SLIDER_STEP = 1;

export function createGoalItemId(type: DayGoalItemTemplate['type']) {
  return `goal-${type}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export function normalizeDayGoalTemplate(template: DayGoalTemplate): DayGoalTemplate {
  return {
    title: template.title.trim(),
    items: template.items
      .map((item) => ({
        ...item,
        label: item.label.trim(),
        sliderMin: item.type === 'slider' ? (item.sliderMin ?? DEFAULT_SLIDER_MIN) : undefined,
        sliderMax: item.type === 'slider' ? (item.sliderMax ?? DEFAULT_SLIDER_MAX) : undefined,
        sliderStep: item.type === 'slider' ? (item.sliderStep ?? DEFAULT_SLIDER_STEP) : undefined,
      }))
      .filter((item) => item.label.length > 0),
  };
}

export function createDefaultValues(template: DayGoalTemplate): DayGoalItemValue[] {
  return template.items.map((item) => ({
    id: item.id,
    checked: item.type === 'checkbox' ? false : undefined,
    value: item.type === 'slider' ? (item.sliderMin ?? DEFAULT_SLIDER_MIN) : undefined,
  }));
}

export function mergeDayGoalValues(
  template: DayGoalTemplate,
  existingValues: DayGoalItemValue[] = [],
): DayGoalItemValue[] {
  const valueMap = new Map(existingValues.map((entry) => [entry.id, entry]));

  return template.items.map((item) => {
    const current = valueMap.get(item.id);
    if (item.type === 'checkbox') {
      return { id: item.id, checked: current?.checked ?? false };
    }

    const min = item.sliderMin ?? DEFAULT_SLIDER_MIN;
    const max = item.sliderMax ?? DEFAULT_SLIDER_MAX;
    const fallback = min;
    const raw = current?.value ?? fallback;
    return { id: item.id, value: Math.min(max, Math.max(min, raw)) };
  });
}

type LegacyDayGoalDay = {
  dayKey: string;
  values: DayGoalItemValue[];
  updatedAt: string;
  title?: string;
  items?: DayGoalItemTemplate[];
  createdAt?: string;
};

function hasLegacyGoalInteraction(day: LegacyDayGoalDay, template: DayGoalTemplate) {
  const values = mergeDayGoalValues(template, day.values);

  return values.some((entry) => {
    if (entry.checked) {
      return true;
    }

    const item = template.items.find((candidate) => candidate.id === entry.id);
    if (item?.type !== 'slider') {
      return false;
    }

    return entry.value !== (item.sliderMin ?? DEFAULT_SLIDER_MIN);
  });
}

export function migrateLegacyDayGoals(
  legacyTemplate: DayGoalTemplate | null,
  days: Record<string, LegacyDayGoalDay>,
): Record<string, DayGoalDay> {
  const template = normalizeDayGoalTemplate(legacyTemplate ?? defaultDayGoalTemplate);
  const migrated: Record<string, DayGoalDay> = {};

  for (const [dayKey, day] of Object.entries(days)) {
    if (day.title && day.items && day.items.length > 0) {
      migrated[dayKey] = {
        dayKey,
        title: day.title,
        items: day.items,
        values: mergeDayGoalValues({ title: day.title, items: day.items }, day.values),
        createdAt: day.createdAt ?? day.updatedAt,
        updatedAt: day.updatedAt,
      };
      continue;
    }

    if (!hasLegacyGoalInteraction(day, template)) {
      continue;
    }

    migrated[dayKey] = {
      dayKey,
      title: template.title,
      items: template.items,
      values: mergeDayGoalValues(template, day.values),
      createdAt: day.createdAt ?? day.updatedAt,
      updatedAt: day.updatedAt,
    };
  }

  return migrated;
}

function resolveItem(template: DayGoalItemTemplate, value?: DayGoalItemValue): ResolvedDayGoalItem {
  if (template.type === 'checkbox') {
    return {
      ...template,
      checked: value?.checked ?? false,
      value: 0,
    };
  }

  const min = template.sliderMin ?? DEFAULT_SLIDER_MIN;
  const max = template.sliderMax ?? DEFAULT_SLIDER_MAX;
  const step = template.sliderStep ?? DEFAULT_SLIDER_STEP;
  const raw = value?.value ?? min;

  return {
    ...template,
    sliderMin: min,
    sliderMax: max,
    sliderStep: step,
    checked: false,
    value: Math.min(max, Math.max(min, raw)),
  };
}

export function resolveDayGoalFromDay(day: DayGoalDay): ResolvedDayGoal {
  const valueMap = new Map(day.values.map((entry) => [entry.id, entry]));
  const items = day.items.map((item) => resolveItem(item, valueMap.get(item.id)));
  const checkboxItems = items.filter((item) => item.type === 'checkbox');

  return {
    dayKey: day.dayKey,
    title: day.title,
    items,
    checkboxTotal: checkboxItems.length,
    checkboxDone: checkboxItems.filter((item) => item.checked).length,
  };
}

export function getDayGoalProgressLabel(goal: ResolvedDayGoal) {
  if (goal.checkboxTotal === 0) {
    return `${goal.items.length} пунктов`;
  }

  return `${goal.checkboxDone}/${goal.checkboxTotal}`;
}

export function dayGoalTemplateFromResolved(goal: ResolvedDayGoal): DayGoalTemplate {
  return {
    title: goal.title,
    items: goal.items.map(({ id, type, label, sliderMin, sliderMax, sliderStep }) => ({
      id,
      type,
      label,
      sliderMin,
      sliderMax,
      sliderStep,
    })),
  };
}