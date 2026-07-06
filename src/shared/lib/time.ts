import { format, isToday, parseISO } from 'date-fns';

import type { CheckInSlot, SlotStatus, TimeSlot } from '../types/models';

export function getDayKey(date: Date) {
  return format(date, 'yyyy-MM-dd');
}

export function formatSlotTime(startAt: string, endAt: string) {
  return `${format(parseISO(startAt), 'HH:mm')} - ${format(parseISO(endAt), 'HH:mm')}`;
}

export function getSlotStatus(slot: TimeSlot, slotDurationMinutes: number, now = new Date()): SlotStatus {
  if (slot.categoryId) {
    return 'filled';
  }

  const endAt = parseISO(slot.endAt).getTime();
  const nowMs = now.getTime();
  const lostThreshold = slotDurationMinutes * 2 * 60 * 1000;

  if (nowMs >= endAt + lostThreshold) {
    return 'lost';
  }

  if (nowMs >= endAt) {
    return 'missed';
  }

  return 'empty';
}

export function isSlotFromToday(slot: TimeSlot) {
  return isToday(parseISO(slot.startAt));
}

function getMissedBacklogSlots(todaySlots: TimeSlot[], slotDurationMinutes: number, now = new Date()) {
  const nowMs = now.getTime();

  return [...todaySlots]
    .filter((slot) => {
      if (slot.categoryId) {
        return false;
      }

      const status = getSlotStatus(slot, slotDurationMinutes, now);
      return status === 'missed' && parseISO(slot.endAt).getTime() <= nowMs;
    })
    .sort((a, b) => a.startAt.localeCompare(b.startAt));
}

export function getNextSlotTransitionDelayMs(
  todaySlots: TimeSlot[],
  slotDurationMinutes: number,
  now = new Date(),
): number {
  const nowMs = now.getTime();
  const delays = [30_000];

  for (const slot of todaySlots) {
    const startMs = parseISO(slot.startAt).getTime();
    const endMs = parseISO(slot.endAt).getTime();
    const lostMs = endMs + slotDurationMinutes * 2 * 60 * 1000;

    if (startMs > nowMs) {
      delays.push(startMs - nowMs + 300);
    }
    if (endMs > nowMs) {
      delays.push(endMs - nowMs + 300);
    }
    if (lostMs > nowMs) {
      delays.push(lostMs - nowMs + 300);
    }
  }

  const midnight = new Date(now);
  midnight.setDate(midnight.getDate() + 1);
  midnight.setHours(0, 0, 2, 0);
  if (midnight.getTime() > nowMs) {
    delays.push(midnight.getTime() - nowMs);
  }

  return Math.max(1000, Math.min(...delays));
}

export function getCurrentTimelineSlotId(
  todaySlots: TimeSlot[],
  slotDurationMinutes: number,
  now = new Date(),
): string | null {
  const nowMs = now.getTime();
  const sorted = [...todaySlots].sort((a, b) => a.startAt.localeCompare(b.startAt));

  if (sorted.length === 0) {
    return null;
  }

  for (let index = 0; index < sorted.length; index += 1) {
    const slot = sorted[index];
    const start = parseISO(slot.startAt).getTime();
    const nextStart = sorted[index + 1]
      ? parseISO(sorted[index + 1].startAt).getTime()
      : parseISO(slot.endAt).getTime() + slotDurationMinutes * 60 * 1000;

    if (nowMs >= start && nowMs < nextStart) {
      return slot.id;
    }
  }

  const upcoming = sorted.find((slot) => parseISO(slot.startAt).getTime() > nowMs);
  if (upcoming) {
    return upcoming.id;
  }

  return sorted[sorted.length - 1]?.id ?? null;
}

export function getCheckInSlot(todaySlots: TimeSlot[], slotDurationMinutes: number, now = new Date()): CheckInSlot | null {
  const nowMs = now.getTime();
  const sorted = [...todaySlots].sort((a, b) => a.startAt.localeCompare(b.startAt));

  for (let index = 0; index < sorted.length; index += 1) {
    const slot = sorted[index];
    const start = parseISO(slot.startAt).getTime();
    const nextStart = sorted[index + 1]
      ? parseISO(sorted[index + 1].startAt).getTime()
      : parseISO(slot.endAt).getTime() + slotDurationMinutes * 60 * 1000;

    if (nowMs < start || nowMs >= nextStart) {
      continue;
    }

    if (!slot.categoryId) {
      const status = getSlotStatus(slot, slotDurationMinutes, now);
      if (status === 'lost') {
        return null;
      }

      return {
        ...slot,
        status,
        checkInKind: 'current',
      };
    }

    const missedBacklog = getMissedBacklogSlots(sorted, slotDurationMinutes, now);
    if (missedBacklog.length === 0) {
      return null;
    }

    return {
      ...missedBacklog[0],
      status: 'missed',
      checkInKind: 'missed_backlog',
    };
  }

  return null;
}