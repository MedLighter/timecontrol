import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import {
  configureNotifications,
  getNotificationPermissionState,
  requestNotificationPermission,
  scheduleSlotNotifications,
} from '../notifications/notificationService';
import type {
  ActivityCategory,
  AnalyticsBundle,
  AppSettings,
  CheckInSlot,
  DailyStats,
  DayGoalTemplate,
  ResolvedDayGoal,
  TimeSlot,
} from '../../shared/types/models';
import type { AppSnapshot } from '../../shared/types/models';
import {
  completeOnboarding,
  createCategory,
  deleteCategory,
  getAppSnapshot,
  resetAllData,
  updateCategory,
  createDayGoal,
  updateDayGoalForDay,
  updateDayGoalItemValue,
  updateSettings,
  updateSlot,
} from '../../shared/lib/storage';
import type { CategoryInput } from '../../shared/lib/storage';
import type { NotificationStatus } from '../../shared/types/models';
import { useSlotTicker } from '../../shared/hooks/useSlotTicker';

type AppState = {
  ready: boolean;
  categories: ActivityCategory[];
  settings: AppSettings | null;
  todaySlots: TimeSlot[];
  tomorrowSlots: TimeSlot[];
  pendingSlot: CheckInSlot | null;
  stats: DailyStats | null;
  analytics: AnalyticsBundle | null;
  notificationStatus: NotificationStatus;
  dayGoals: Record<string, ResolvedDayGoal> | null;
};

type AppContextValue = AppState & {
  refresh: () => Promise<void>;
  syncNow: () => Promise<void>;
  finishOnboarding: () => Promise<void>;
  saveSlot: (slotId: string, categoryId: string, note: string) => Promise<void>;
  patchSlot: (slotId: string, patch: Partial<TimeSlot>) => Promise<void>;
  patchSettings: (patch: Partial<AppSettings>) => Promise<void>;
  createCategory: (input: CategoryInput) => Promise<void>;
  updateCategory: (categoryId: string, input: Partial<CategoryInput>) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  createDayGoal: (dayKey: string, template?: DayGoalTemplate) => Promise<void>;
  updateDayGoalForDay: (dayKey: string, template: DayGoalTemplate) => Promise<void>;
  updateDayGoalItemValue: (
    dayKey: string,
    itemId: string,
    patch: { checked?: boolean; value?: number },
  ) => Promise<void>;
  wipeData: () => Promise<void>;
};

const initialState: AppState = {
  ready: false,
  categories: [],
  settings: null,
  todaySlots: [],
  tomorrowSlots: [],
  pendingSlot: null,
  stats: null,
  analytics: null,
  notificationStatus: 'unknown',
  dayGoals: null,
};

const AppContext = createContext<AppContextValue | null>(null);

function snapshotToState(snapshot: AppSnapshot, notificationStatus: NotificationStatus, ready = true): AppState {
  return {
    ready,
    categories: snapshot.categories,
    settings: snapshot.settings,
    todaySlots: snapshot.todaySlots,
    tomorrowSlots: snapshot.tomorrowSlots,
    pendingSlot: snapshot.pendingSlot,
    stats: snapshot.stats,
    analytics: snapshot.analytics,
    notificationStatus,
    dayGoals: snapshot.dayGoals,
  };
}

function shouldRescheduleNotifications(patch: Partial<AppSettings>) {
  return (
    patch.trackingEnabled !== undefined ||
    patch.aggressionLevel !== undefined ||
    patch.startHour !== undefined ||
    patch.endHour !== undefined ||
    patch.slotDurationMinutes !== undefined
  );
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  const notificationsConfigured = useRef(false);
  const rescheduleQueue = useRef<Promise<void>>(Promise.resolve());

  const queueNotificationReschedule = useCallback((settings: AppSettings, slots: TimeSlot[]) => {
    rescheduleQueue.current = rescheduleQueue.current
      .then(() => scheduleSlotNotifications(settings, slots))
      .catch(() => undefined);
    return rescheduleQueue.current;
  }, []);

  const applySnapshot = useCallback((snapshot: AppSnapshot, notificationStatus: NotificationStatus) => {
    setState(snapshotToState(snapshot, notificationStatus));
  }, []);

  const refresh = useCallback(async () => {
    if (!notificationsConfigured.current) {
      await configureNotifications();
      notificationsConfigured.current = true;
    }

    const [snapshot, granted] = await Promise.all([getAppSnapshot(), getNotificationPermissionState()]);
    applySnapshot(snapshot, granted ? 'granted' : 'denied');
  }, [applySnapshot]);

  const syncNow = useCallback(async () => {
    const snapshot = await getAppSnapshot();
    setState((prev) => {
      if (!prev.ready) {
        return prev;
      }

      return {
        ...prev,
        todaySlots: snapshot.todaySlots,
        tomorrowSlots: snapshot.tomorrowSlots,
        pendingSlot: snapshot.pendingSlot,
        stats: snapshot.stats,
        analytics: snapshot.analytics,
      };
    });
  }, []);

  useSlotTicker({
    enabled: state.ready,
    settings: state.settings,
    todaySlots: state.todaySlots,
    onTick: () => {
      void syncNow();
    },
  });

  const bootstrap = useCallback(async () => {
    await configureNotifications();
    notificationsConfigured.current = true;

    const [snapshot, granted] = await Promise.all([getAppSnapshot(), getNotificationPermissionState()]);
    applySnapshot(snapshot, granted ? 'granted' : 'denied');
    void queueNotificationReschedule(snapshot.settings, [...snapshot.todaySlots, ...snapshot.tomorrowSlots]);
  }, [applySnapshot, queueNotificationReschedule]);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  const finishOnboarding = useCallback(async () => {
    await completeOnboarding();
    await requestNotificationPermission();
    const [snapshot, granted] = await Promise.all([getAppSnapshot(), getNotificationPermissionState()]);
    applySnapshot(snapshot, granted ? 'granted' : 'denied');
    void queueNotificationReschedule(snapshot.settings, [...snapshot.todaySlots, ...snapshot.tomorrowSlots]);
  }, [applySnapshot, queueNotificationReschedule]);

  const saveSlot = useCallback(
    async (slotId: string, categoryId: string, note: string) => {
      const snapshot = await updateSlot(slotId, { categoryId, note: note.trim() });
      setState((prev) => ({
        ...prev,
        ...snapshotToState(snapshot, prev.notificationStatus),
      }));
      void queueNotificationReschedule(snapshot.settings, [...snapshot.todaySlots, ...snapshot.tomorrowSlots]);
    },
    [queueNotificationReschedule],
  );

  const patchSlot = useCallback(
    async (slotId: string, patch: Partial<TimeSlot>) => {
      const snapshot = await updateSlot(slotId, patch);
      setState((prev) => ({
        ...prev,
        ...snapshotToState(snapshot, prev.notificationStatus),
      }));
      void queueNotificationReschedule(snapshot.settings, [...snapshot.todaySlots, ...snapshot.tomorrowSlots]);
    },
    [queueNotificationReschedule],
  );

  const patchSettings = useCallback(
    async (patch: Partial<AppSettings>) => {
      if (patch.trackingEnabled) {
        await requestNotificationPermission();
      }

      await updateSettings(patch);
      const [snapshot, granted] = await Promise.all([getAppSnapshot(), getNotificationPermissionState()]);
      applySnapshot(snapshot, granted ? 'granted' : 'denied');

      if (shouldRescheduleNotifications(patch)) {
        void queueNotificationReschedule(snapshot.settings, [...snapshot.todaySlots, ...snapshot.tomorrowSlots]);
      }
    },
    [applySnapshot, queueNotificationReschedule],
  );

  const applyCategorySnapshot = useCallback((snapshot: AppSnapshot) => {
    setState((prev) => ({
      ...prev,
      ...snapshotToState(snapshot, prev.notificationStatus),
    }));
  }, []);

  const applyDayGoalSnapshot = useCallback((snapshot: AppSnapshot) => {
    setState((prev) => ({
      ...prev,
      dayGoals: snapshot.dayGoals,
    }));
  }, []);

  const handleCreateCategory = useCallback(
    async (input: CategoryInput) => {
      const snapshot = await createCategory(input);
      applyCategorySnapshot(snapshot);
    },
    [applyCategorySnapshot],
  );

  const handleUpdateCategory = useCallback(
    async (categoryId: string, input: Partial<CategoryInput>) => {
      const snapshot = await updateCategory(categoryId, input);
      applyCategorySnapshot(snapshot);
    },
    [applyCategorySnapshot],
  );

  const handleDeleteCategory = useCallback(
    async (categoryId: string) => {
      const snapshot = await deleteCategory(categoryId);
      applyCategorySnapshot(snapshot);
      void queueNotificationReschedule(snapshot.settings, [...snapshot.todaySlots, ...snapshot.tomorrowSlots]);
    },
    [applyCategorySnapshot, queueNotificationReschedule],
  );

  const handleCreateDayGoal = useCallback(
    async (dayKey: string, template?: DayGoalTemplate) => {
      const snapshot = await createDayGoal(dayKey, template);
      applyDayGoalSnapshot(snapshot);
    },
    [applyDayGoalSnapshot],
  );

  const handleUpdateDayGoalForDay = useCallback(
    async (dayKey: string, template: DayGoalTemplate) => {
      const snapshot = await updateDayGoalForDay(dayKey, template);
      applyDayGoalSnapshot(snapshot);
    },
    [applyDayGoalSnapshot],
  );

  const handleUpdateDayGoalItemValue = useCallback(
    async (dayKey: string, itemId: string, patch: { checked?: boolean; value?: number }) => {
      const snapshot = await updateDayGoalItemValue(itemId, patch, dayKey);
      applyDayGoalSnapshot(snapshot);
    },
    [applyDayGoalSnapshot],
  );

  const wipeData = useCallback(async () => {
    await resetAllData();
    const [snapshot, granted] = await Promise.all([getAppSnapshot(), getNotificationPermissionState()]);
    applySnapshot(snapshot, granted ? 'granted' : 'denied');
    void queueNotificationReschedule(snapshot.settings, [...snapshot.todaySlots, ...snapshot.tomorrowSlots]);
  }, [applySnapshot, queueNotificationReschedule]);

  const value = useMemo(
    () => ({
      ...state,
      refresh,
      syncNow,
      finishOnboarding,
      saveSlot,
      patchSlot,
      patchSettings,
      createCategory: handleCreateCategory,
      updateCategory: handleUpdateCategory,
      deleteCategory: handleDeleteCategory,
      createDayGoal: handleCreateDayGoal,
      updateDayGoalForDay: handleUpdateDayGoalForDay,
      updateDayGoalItemValue: handleUpdateDayGoalItemValue,
      wipeData,
    }),
    [
      finishOnboarding,
      handleCreateCategory,
      handleDeleteCategory,
      handleUpdateCategory,
      handleCreateDayGoal,
      handleUpdateDayGoalForDay,
      handleUpdateDayGoalItemValue,
      patchSettings,
      patchSlot,
      refresh,
      syncNow,
      saveSlot,
      state,
      wipeData,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useAppState must be used inside AppProvider');
  }

  return context;
}