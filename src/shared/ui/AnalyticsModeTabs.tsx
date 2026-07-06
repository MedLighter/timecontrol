import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, typography } from '../config/theme';

export type AnalyticsMode = 'day' | 'week';

type Props = {
  mode: AnalyticsMode;
  onChange: (mode: AnalyticsMode) => void;
};

const tabs: Array<{ id: AnalyticsMode; label: string }> = [
  { id: 'day', label: 'Сегодня' },
  { id: 'week', label: 'Неделя' },
];

export function AnalyticsModeTabs({ mode, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      {tabs.map((tab) => {
        const active = mode === tab.id;
        return (
          <Pressable
            key={tab.id}
            onPress={() => {
              void Haptics.selectionAsync();
              onChange(tab.id);
            }}
            style={[styles.tab, active && styles.tabActive]}
          >
            <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  tabActive: {
    backgroundColor: 'rgba(77,141,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(130,180,255,0.2)',
  },
  tabText: {
    color: colors.textSecondary,
    ...typography.caption,
    fontWeight: '600',
  },
  tabTextActive: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
});