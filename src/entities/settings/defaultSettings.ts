import type { AppSettings } from '../../shared/types/models';

export const defaultSettings: AppSettings = {
  trackingEnabled: true,
  startHour: 8,
  endHour: 23,
  slotDurationMinutes: 30,
  aggressionLevel: 'normal',
  vibrationEnabled: true,
  soundEnabled: true,
  persistentNotificationEnabled: false,
  onboardingCompleted: false,
};
