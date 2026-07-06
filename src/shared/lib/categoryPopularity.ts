import type { ActivityCategory, TimeSlot } from '../types/models';

export type CategoryUsageCounts = Map<string, number>;

export function buildCategoryUsageCounts(slots: readonly TimeSlot[]): CategoryUsageCounts {
  const counts: CategoryUsageCounts = new Map();

  for (let index = 0; index < slots.length; index += 1) {
    const categoryId = slots[index].categoryId;
    if (!categoryId) {
      continue;
    }

    counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
  }

  return counts;
}

export function sortCategoriesByUsage(
  categories: readonly ActivityCategory[],
  usageCounts: ReadonlyMap<string, number>,
): ActivityCategory[] {
  return categories
    .map((category, index) => ({ category, index }))
    .sort((left, right) => {
      const usageDiff = (usageCounts.get(right.category.id) ?? 0) - (usageCounts.get(left.category.id) ?? 0);
      if (usageDiff !== 0) {
        return usageDiff;
      }

      return left.index - right.index;
    })
    .map((entry) => entry.category);
}