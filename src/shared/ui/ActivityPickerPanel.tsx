import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../config/theme';
import type { ActivityCategory } from '../types/models';
import { ActivityChip } from './ActivityChip';

type Props = {
  categories: ActivityCategory[];
  selectedId: string;
  onSelect: (id: string) => void;
  style?: object;
};

export function ActivityPickerPanel({ categories, selectedId, onSelect, style }: Props) {
  return (
    <View style={[styles.section, style]}>
      <View style={styles.header}>
        <Text style={styles.title}>Активность</Text>
        <Text style={styles.hint}>{categories.length} вариантов</Text>
      </View>
      <View style={styles.panel}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
        >
          {categories.map((item) => (
            <View key={item.id} style={styles.gridItem}>
              <ActivityChip
                item={item}
                selected={selectedId === item.id}
                onPress={() => {
                  void Haptics.selectionAsync();
                  onSelect(item.id);
                }}
              />
            </View>
          ))}
        </ScrollView>
        <LinearGradient pointerEvents="none" colors={['transparent', 'rgba(7,10,15,0.72)']} style={styles.fade} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    flex: 1,
    minHeight: 0,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  hint: {
    color: colors.textMuted,
    ...typography.caption,
  },
  panel: {
    flex: 1,
    minHeight: 0,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(16,21,31,0.55)',
    overflow: 'hidden',
  },
  scroll: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
    padding: spacing.sm,
    paddingBottom: spacing.lg,
  },
  gridItem: {
    width: '31.6%',
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 22,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
});