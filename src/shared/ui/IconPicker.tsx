import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { activityIconOptions } from '../../entities/activity/activityIcons';
import { colors, radius, spacing, typography } from '../config/theme';

type Props = {
  value: string;
  onChange: (icon: string) => void;
};

export function IconPicker({ value, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Иконка</Text>
      <Text style={styles.hint}>{activityIconOptions.length} вариантов — прокрути список</Text>
      <ScrollView
        style={styles.gridScroll}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
      >
        {activityIconOptions.map((icon) => {
          const selected = value === icon;
          return (
            <Pressable
              key={icon}
              onPress={() => onChange(icon)}
              style={[styles.gridItem, selected && styles.gridItemSelected]}
            >
              <Text style={styles.gridIcon}>{icon}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  label: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  hint: {
    color: colors.textMuted,
    ...typography.caption,
  },
  gridScroll: {
    maxHeight: 232,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    padding: spacing.sm,
  },
  gridItem: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  gridItemSelected: {
    borderColor: colors.accent,
    backgroundColor: 'rgba(77,141,255,0.16)',
  },
  gridIcon: {
    fontSize: 20,
  },
});