import { AppState, type AppStateStatus } from 'react-native';
import { useEffect } from 'react';

export function useAppLifecycle(onForeground: () => void) {
  useEffect(() => {
    let previousState: AppStateStatus = AppState.currentState;

    const subscription = AppState.addEventListener('change', (nextState) => {
      const cameToForeground = previousState.match(/inactive|background/) && nextState === 'active';
      previousState = nextState;

      if (cameToForeground) {
        onForeground();
      }
    });

    return () => subscription.remove();
  }, [onForeground]);
}
