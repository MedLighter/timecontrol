import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import type { AppSettings, TimeSlot } from '../types/models';
import { getNextSlotTransitionDelayMs } from '../lib/time';

type Options = {
  enabled: boolean;
  settings: AppSettings | null;
  todaySlots: TimeSlot[];
  onTick: () => void;
};

export function useSlotTicker({ enabled, settings, todaySlots, onTick }: Options) {
  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;

  useEffect(() => {
    if (!enabled || !settings) {
      return;
    }

    let timeout: ReturnType<typeof setTimeout> | undefined;
    let appState: AppStateStatus = AppState.currentState;

    const schedule = () => {
      if (timeout) {
        clearTimeout(timeout);
      }

      if (appState !== 'active') {
        return;
      }

      const delay = getNextSlotTransitionDelayMs(todaySlots, settings.slotDurationMinutes);
      timeout = setTimeout(() => {
        onTickRef.current();
        schedule();
      }, delay);
    };

    schedule();

    const subscription = AppState.addEventListener('change', (nextState) => {
      const becameActive = appState.match(/inactive|background/) && nextState === 'active';
      appState = nextState;

      if (becameActive) {
        onTickRef.current();
      }

      if (nextState === 'active') {
        schedule();
      } else if (timeout) {
        clearTimeout(timeout);
        timeout = undefined;
      }
    });

    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
      subscription.remove();
    };
  }, [enabled, settings, todaySlots]);
}