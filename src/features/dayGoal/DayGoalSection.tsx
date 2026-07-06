import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { defaultDayGoalTemplate } from '../../entities/dayGoal/defaultDayGoal';
import { useAppState } from '../app/appContext';
import { dayGoalTemplateFromResolved, getDayGoalProgressLabel } from '../../shared/lib/dayGoals';
import { getDayKey } from '../../shared/lib/time';
import { colors, radius, spacing, typography } from '../../shared/config/theme';
import type { DayGoalTemplate, ResolvedDayGoalItem } from '../../shared/types/models';
import { AnimatedProgressBar } from '../../shared/ui/AnimatedProgressBar';
import { CollapsibleSection } from '../../shared/ui/CollapsibleSection';
import { CosmicSlider } from '../../shared/ui/CosmicSlider';
import { DayGoalCalendar } from '../../shared/ui/DayGoalCalendar';
import { DayGoalEditorModal } from '../../shared/ui/DayGoalEditorModal';
import { FadeInView } from '../../shared/ui/FadeInView';
import { PrimaryButton } from '../../shared/ui/PrimaryButton';

function GoalCheckboxRow({
  item,
  onToggle,
}: {
  item: ResolvedDayGoalItem;
  onToggle: (checked: boolean) => void;
}) {
  return (
    <Pressable
      onPress={() => {
        void Haptics.selectionAsync();
        onToggle(!item.checked);
      }}
      style={({ pressed }) => [styles.checkboxRow, pressed && styles.rowPressed]}
    >
      <View style={[styles.checkbox, item.checked && styles.checkboxChecked]}>
        {item.checked ? <Text style={styles.checkboxMark}>✓</Text> : null}
      </View>
      <Text style={[styles.itemLabel, item.checked && styles.itemLabelDone]}>{item.label}</Text>
    </Pressable>
  );
}

function GoalSliderRow({
  item,
  onChange,
}: {
  item: ResolvedDayGoalItem;
  onChange: (value: number) => void;
}) {
  return (
    <View style={styles.sliderRow}>
      <View style={styles.sliderHeader}>
        <Text style={styles.itemLabel}>{item.label}</Text>
        <Text style={styles.sliderRange}>
          {item.sliderMin}–{item.sliderMax}
        </Text>
      </View>
      <CosmicSlider
        value={item.value}
        min={item.sliderMin}
        max={item.sliderMax}
        step={item.sliderStep}
        onChange={onChange}
      />
    </View>
  );
}

export function DayGoalSection() {
  const { dayGoals, createDayGoal, updateDayGoalForDay, updateDayGoalItemValue } = useAppState();
  const [selectedDayKey, setSelectedDayKey] = useState(() => getDayKey(new Date()));
  const [editorVisible, setEditorVisible] = useState(false);
  const [editorTemplate, setEditorTemplate] = useState<DayGoalTemplate>(defaultDayGoalTemplate);
  const [editorMode, setEditorMode] = useState<'create' | 'edit'>('create');

  const goalDayKeys = useMemo(() => Object.keys(dayGoals ?? {}).sort(), [dayGoals]);
  const selectedGoal = dayGoals?.[selectedDayKey] ?? null;
  const selectedDateLabel = useMemo(
    () => format(parseISO(`${selectedDayKey}T12:00:00`), 'd MMMM', { locale: ru }),
    [selectedDayKey],
  );

  const progress = useMemo(() => {
    if (!selectedGoal) {
      return 0;
    }

    if (selectedGoal.checkboxTotal === 0) {
      return selectedGoal.items.length === 0 ? 0 : 100;
    }

    return Math.round((selectedGoal.checkboxDone / selectedGoal.checkboxTotal) * 100);
  }, [selectedGoal]);

  const openCreateEditor = () => {
    setEditorMode('create');
    setEditorTemplate(defaultDayGoalTemplate);
    setEditorVisible(true);
  };

  const openEditEditor = () => {
    if (!selectedGoal) {
      return;
    }

    setEditorMode('edit');
    setEditorTemplate(dayGoalTemplateFromResolved(selectedGoal));
    setEditorVisible(true);
  };

  const handleSaveTemplate = (template: DayGoalTemplate) => {
    if (editorMode === 'create') {
      void createDayGoal(selectedDayKey, template).then(() => setEditorVisible(false));
      return;
    }

    void updateDayGoalForDay(selectedDayKey, template).then(() => setEditorVisible(false));
  };

  return (
    <>
      <FadeInView delay={60} translateY={20}>
        <View style={styles.wrap}>
          <DayGoalCalendar
            selectedDayKey={selectedDayKey}
            goalDayKeys={goalDayKeys}
            onSelectDayKey={setSelectedDayKey}
          />

          {!selectedGoal ? (
            <GlassCardPlaceholder
              dateLabel={selectedDateLabel}
              onCreate={openCreateEditor}
            />
          ) : (
            <CollapsibleSection
              title="Цель дня"
              subtitle={`${selectedDateLabel} · ${selectedGoal.title}`}
              infoTitle="Цель дня"
              infoMessage="У каждого дня может быть своя цель. Выбери дату в календаре, создай цель и отмечай чекбоксы и шкалы."
              badge={getDayGoalProgressLabel(selectedGoal)}
              defaultExpanded={false}
            >
              <View style={styles.content}>
                <Text style={styles.goalTitle}>{selectedGoal.title}</Text>

                {selectedGoal.checkboxTotal > 0 ? (
                  <View style={styles.progressBlock}>
                    <View style={styles.progressHeader}>
                      <Text style={styles.progressLabel}>Чекбоксы</Text>
                      <Text style={styles.progressValue}>{progress}%</Text>
                    </View>
                    <AnimatedProgressBar progress={progress} />
                  </View>
                ) : null}

                <View style={styles.items}>
                  {selectedGoal.items.map((item) =>
                    item.type === 'checkbox' ? (
                      <GoalCheckboxRow
                        key={item.id}
                        item={item}
                        onToggle={(checked) => void updateDayGoalItemValue(selectedDayKey, item.id, { checked })}
                      />
                    ) : (
                      <GoalSliderRow
                        key={item.id}
                        item={item}
                        onChange={(value) => void updateDayGoalItemValue(selectedDayKey, item.id, { value })}
                      />
                    ),
                  )}
                </View>

                <PrimaryButton title="Настроить цель" onPress={openEditEditor} />
              </View>
            </CollapsibleSection>
          )}
        </View>
      </FadeInView>

      <DayGoalEditorModal
        visible={editorVisible}
        template={editorTemplate}
        onClose={() => setEditorVisible(false)}
        onSave={handleSaveTemplate}
      />
    </>
  );
}

function GlassCardPlaceholder({ dateLabel, onCreate }: { dateLabel: string; onCreate: () => void }) {
  return (
    <View style={styles.createWrap}>
      <Text style={styles.createHint}>На {dateLabel} цель ещё не задана.</Text>
      <PrimaryButton title={`Создать цель на ${dateLabel}`} onPress={onCreate} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  content: {
    gap: spacing.md,
  },
  goalTitle: {
    color: colors.textPrimary,
    ...typography.h2,
    fontSize: 20,
    lineHeight: 26,
  },
  progressBlock: {
    gap: spacing.xs,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressLabel: {
    color: colors.textSecondary,
    ...typography.caption,
    fontWeight: '600',
  },
  progressValue: {
    color: colors.accent,
    ...typography.caption,
    fontWeight: '700',
  },
  items: {
    gap: spacing.sm,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
  },
  rowPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.orbit,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(77,141,255,0.08)',
  },
  checkboxChecked: {
    borderColor: colors.accent,
    backgroundColor: 'rgba(77,141,255,0.28)',
  },
  checkboxMark: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  itemLabel: {
    flex: 1,
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '600',
  },
  itemLabelDone: {
    color: colors.textSecondary,
    textDecorationLine: 'line-through',
  },
  sliderRow: {
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  sliderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sliderRange: {
    color: colors.textMuted,
    ...typography.caption,
  },
  createWrap: {
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  createHint: {
    color: colors.textSecondary,
    ...typography.caption,
    lineHeight: 18,
  },
});