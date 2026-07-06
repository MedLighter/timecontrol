export type ActivityCategory = {
  id: string;
  title: string;
  icon: string;
  color: string;
  isProductive: boolean;
  isDefault: boolean;
};

export type SlotStatus = 'empty' | 'filled' | 'missed' | 'lost';

export type TimeSlot = {
  id: string;
  startAt: string;
  endAt: string;
  categoryId?: string;
  note?: string;
  status: SlotStatus;
  createdAt: string;
  updatedAt: string;
};

export type AggressionLevel = 'soft' | 'normal' | 'hard' | 'insane';

export type AppSettings = {
  trackingEnabled: boolean;
  startHour: number;
  endHour: number;
  slotDurationMinutes: number;
  aggressionLevel: AggressionLevel;
  vibrationEnabled: boolean;
  soundEnabled: boolean;
  persistentNotificationEnabled: boolean;
  onboardingCompleted: boolean;
};

export type CategoryBreakdownItem = {
  categoryId: string;
  title: string;
  color: string;
  minutes: number;
  sessions: number;
};

export type DailyStats = {
  totalSlots: number;
  filledSlots: number;
  missedSlots: number;
  lostSlots: number;
  emptySlots: number;
  productiveMinutes: number;
  distractedMinutes: number;
  completionRate: number;
  focusRatio: number;
  categoryBreakdown: CategoryBreakdownItem[];
};

export type DayPoint = {
  dateKey: string;
  label: string;
  shortLabel: string;
  isToday: boolean;
  completionRate: number;
  filledSlots: number;
  totalSlots: number;
  productiveMinutes: number;
  missedSlots: number;
  lostSlots: number;
  hasData: boolean;
};

export type WeeklyStats = {
  weekStart: string;
  weekEnd: string;
  weekLabel: string;
  totalSlots: number;
  filledSlots: number;
  missedSlots: number;
  lostSlots: number;
  emptySlots: number;
  completionRate: number;
  productiveMinutes: number;
  distractedMinutes: number;
  focusRatio: number;
  trackedDays: number;
  activeDays: number;
  avgCompletionRate: number;
  bestDay: { dateKey: string; label: string; completionRate: number } | null;
  worstDay: { dateKey: string; label: string; completionRate: number } | null;
  dayPoints: DayPoint[];
  categoryBreakdown: CategoryBreakdownItem[];
  streakDays: number;
};

export type HourBucket = {
  hour: number;
  label: string;
  sessions: number;
  productiveSessions: number;
  minutes: number;
};

export type DailyInsights = {
  peakHour: HourBucket | null;
  topCategory: CategoryBreakdownItem | null;
  slotsRemaining: number;
  avgSlotsPerActiveHour: number;
  lossRate: number;
};

export type AnalyticsBundle = {
  daily: DailyStats;
  dailyInsights: DailyInsights;
  weekly: WeeklyStats;
  previousWeek: {
    weekLabel: string;
    completionRate: number;
    filledSlots: number;
    productiveMinutes: number;
    activeDays: number;
  } | null;
  weekDelta: number | null;
  todayHourHeatmap: HourBucket[];
  weekHourHeatmap: HourBucket[];
};

export type DayGoalItemType = 'checkbox' | 'slider';

export type DayGoalItemTemplate = {
  id: string;
  type: DayGoalItemType;
  label: string;
  sliderMin?: number;
  sliderMax?: number;
  sliderStep?: number;
};

export type DayGoalTemplate = {
  title: string;
  items: DayGoalItemTemplate[];
};

export type DayGoalItemValue = {
  id: string;
  checked?: boolean;
  value?: number;
};

export type DayGoalDay = {
  dayKey: string;
  title: string;
  items: DayGoalItemTemplate[];
  values: DayGoalItemValue[];
  createdAt: string;
  updatedAt: string;
};

export type ResolvedDayGoalItem = DayGoalItemTemplate & {
  checked: boolean;
  value: number;
};

export type ResolvedDayGoal = {
  dayKey: string;
  title: string;
  items: ResolvedDayGoalItem[];
  checkboxTotal: number;
  checkboxDone: number;
};

export type NotificationStatus = 'unknown' | 'granted' | 'denied';

export type CheckInSlot = TimeSlot & {
  checkInKind: 'current' | 'missed_backlog';
};

export type AppSnapshot = {
  settings: AppSettings;
  categories: ActivityCategory[];
  todaySlots: TimeSlot[];
  tomorrowSlots: TimeSlot[];
  pendingSlot: CheckInSlot | null;
  stats: DailyStats;
  analytics: AnalyticsBundle;
  dayFinished: boolean;
  dayGoals: Record<string, ResolvedDayGoal>;
};
