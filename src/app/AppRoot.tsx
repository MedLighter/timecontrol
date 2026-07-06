import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppProvider, useAppState } from '../features/app/appContext';
import { colors } from '../shared/config/theme';
import { useAppLifecycle } from '../shared/hooks/useAppLifecycle';
import { AppNavigator } from './navigation/AppNavigator';

export function AppRoot() {
  return (
    <AppProvider>
      <RootContent />
    </AppProvider>
  );
}

function RootContent() {
  const { ready, refresh } = useAppState();

  useAppLifecycle(() => {
    void refresh();
  });

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  return <AppNavigator />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
