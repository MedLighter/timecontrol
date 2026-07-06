import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { useEffect, useRef } from 'react';

import { useAppState } from '../../features/app/appContext';
import { addNotificationTapListener, getLastNotificationSlotId } from '../../features/notifications/notificationService';
import { BottomNav } from '../../shared/ui/BottomNav';
import { colors } from '../../shared/config/theme';
import { AnalyticsScreen } from '../../screens/AnalyticsScreen';
import { CheckInScreen } from '../../screens/CheckInScreen';
import { OnboardingScreen } from '../../screens/OnboardingScreen';
import { SettingsScreen } from '../../screens/SettingsScreen';
import { TodayScreen } from '../../screens/TodayScreen';
import { navigationRef } from './navigationRef';
import type { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    text: colors.textPrimary,
    border: colors.border,
    primary: colors.accent,
  },
};

export function AppNavigator() {
  const { settings, pendingSlot } = useAppState();
  const initialRouteRef = useRef<keyof RootTabParamList | null>(null);

  if (!initialRouteRef.current) {
    initialRouteRef.current = pendingSlot ? 'CheckIn' : 'Today';
  }

  useEffect(() => {
    void getLastNotificationSlotId().then((slotId) => {
      if (slotId && navigationRef.isReady()) {
        navigationRef.navigate('CheckIn');
      }
    });

    const subscription = addNotificationTapListener(() => {
      if (navigationRef.isReady()) {
        navigationRef.navigate('CheckIn');
      }
    });

    return () => subscription.remove();
  }, []);

  return (
    <NavigationContainer theme={theme} ref={navigationRef}>
      {!settings?.onboardingCompleted ? (
        <OnboardingScreen />
      ) : (
        <Tab.Navigator
          initialRouteName={initialRouteRef.current}
          screenOptions={{
            headerShown: false,
            animation: 'fade',
          }}
          tabBar={(props) => <BottomNav {...props} />}
        >
          <Tab.Screen name="CheckIn" component={CheckInScreen} options={{ title: 'Отметка', tabBarLabel: 'Отметка' }} />
          <Tab.Screen name="Today" component={TodayScreen} options={{ title: 'Сегодня', tabBarLabel: 'Сегодня' }} />
          <Tab.Screen name="Analytics" component={AnalyticsScreen} options={{ title: 'Аналитика', tabBarLabel: 'Аналитика' }} />
          <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Настройки', tabBarLabel: 'Настройки' }} />
        </Tab.Navigator>
      )}
    </NavigationContainer>
  );
}
