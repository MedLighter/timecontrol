import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { createGoalItemId } from '../lib/dayGoals';
import type { DayGoalItemTemplate, DayGoalTemplate } from '../types/models';
import { colors, radius, spacing, typography } from '../config/theme';
import { ConfirmDialog } from './ConfirmDialog';
import { PrimaryButton } from './PrimaryButton';
import { SheetHandle } from './SheetHandle';

type Props = {
  visible: boolean;
  template: DayGoalTemplate;
  onClose: () => void;
  onSave: (template: DayGoalTemplate) => void;
};

type FormState = {
  title: string;
  items: DayGoalItemTemplate[];
};

function cloneTemplate(template: DayGoalTemplate): FormState {
  return {
    title: template.title,
    items: template.items.map((item) => ({ ...item })),
  };
}

function isFormDirty(current: FormState, initial: FormState) {
  if (current.title.trim() !== initial.title.trim()) {
    return true;
  }

  if (current.items.length !== initial.items.length) {
    return true;
  }

  return current.items.some((item, index) => {
    const baseline = initial.items[index];
    if (!baseline) {
      return true;
    }

    return (
      item.id !== baseline.id ||
      item.type !== baseline.type ||
      item.label.trim() !== baseline.label.trim() ||
      item.sliderMin !== baseline.sliderMin ||
      item.sliderMax !== baseline.sliderMax ||
      item.sliderStep !== baseline.sliderStep
    );
  });
}

export function DayGoalEditorModal({ visible, template, onClose, onSave }: Props) {
  const insets = useSafeAreaInsets();
  const [initial, setInitial] = useState<FormState>(() => cloneTemplate(template));
  const [title, setTitle] = useState(template.title);
  const [items, setItems] = useState<DayGoalItemTemplate[]>(template.items.map((item) => ({ ...item })));
  const [discardConfirmVisible, setDiscardConfirmVisible] = useState(false);

  useEffect(() => {
    if (!visible) {
      setDiscardConfirmVisible(false);
      return;
    }

    const snapshot = cloneTemplate(template);
    setInitial(snapshot);
    setTitle(snapshot.title);
    setItems(snapshot.items);
  }, [template, visible]);

  const current = useMemo(() => ({ title, items }), [items, title]);
  const dirty = isFormDirty(current, initial);
  const canSave = title.trim().length > 0 && items.every((item) => item.label.trim().length > 0);

  const attemptClose = () => {
    if (!dirty) {
      onClose();
      return;
    }

    setDiscardConfirmVisible(true);
  };

  const addItem = (type: DayGoalItemTemplate['type']) => {
    setItems((prev) => [
      ...prev,
      {
        id: createGoalItemId(type),
        type,
        label: type === 'checkbox' ? 'Новый пункт' : 'Новая шкала',
        sliderMin: 0,
        sliderMax: 10,
        sliderStep: 1,
      },
    ]);
  };

  const updateItem = (id: string, patch: Partial<DayGoalItemTemplate>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <>
      <Modal visible={visible} transparent animationType="fade" onRequestClose={attemptClose}>
        <View style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={attemptClose} />
          <View style={styles.sheet}>
            <SheetHandle />

            <View style={styles.header}>
              <View style={styles.headerCopy}>
                <Text style={styles.headerTitle}>Цель дня</Text>
                <Text style={styles.headerSubtitle}>Чекбоксы и шкалы с любыми подписями.</Text>
              </View>
              <Pressable onPress={attemptClose} hitSlop={12} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>✕</Text>
              </Pressable>
            </View>

            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.field}>
                <Text style={styles.label}>Заголовок</Text>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Например: Продуктивный вторник"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>

              <View style={styles.itemsHeader}>
                <Text style={styles.label}>Пункты</Text>
                <View style={styles.addRow}>
                  <Pressable onPress={() => addItem('checkbox')} style={styles.addChip}>
                    <Text style={styles.addChipText}>+ чекбокс</Text>
                  </Pressable>
                  <Pressable onPress={() => addItem('slider')} style={styles.addChip}>
                    <Text style={styles.addChipText}>+ шкала</Text>
                  </Pressable>
                </View>
              </View>

              {items.length === 0 ? (
                <Text style={styles.emptyHint}>Добавь хотя бы один чекбокс или шкалу.</Text>
              ) : null}

              {items.map((item, index) => (
                <View key={item.id} style={styles.itemCard}>
                  <View style={styles.itemTop}>
                    <View style={styles.typeBadge}>
                      <Text style={styles.typeBadgeText}>{item.type === 'checkbox' ? 'Чекбокс' : 'Шкала'}</Text>
                    </View>
                    <Pressable onPress={() => removeItem(item.id)} hitSlop={8}>
                      <Text style={styles.removeText}>Удалить</Text>
                    </Pressable>
                  </View>

                  <TextInput
                    value={item.label}
                    onChangeText={(value) => updateItem(item.id, { label: value })}
                    placeholder={`Описание пункта ${index + 1}`}
                    placeholderTextColor={colors.textMuted}
                    style={styles.input}
                  />

                  {item.type === 'slider' ? (
                    <View style={styles.sliderFields}>
                      <View style={styles.sliderField}>
                        <Text style={styles.miniLabel}>Мин</Text>
                        <TextInput
                          value={String(item.sliderMin ?? 0)}
                          onChangeText={(value) => updateItem(item.id, { sliderMin: Number(value) || 0 })}
                          keyboardType="number-pad"
                          style={styles.miniInput}
                        />
                      </View>
                      <View style={styles.sliderField}>
                        <Text style={styles.miniLabel}>Макс</Text>
                        <TextInput
                          value={String(item.sliderMax ?? 10)}
                          onChangeText={(value) => updateItem(item.id, { sliderMax: Number(value) || 10 })}
                          keyboardType="number-pad"
                          style={styles.miniInput}
                        />
                      </View>
                      <View style={styles.sliderField}>
                        <Text style={styles.miniLabel}>Шаг</Text>
                        <TextInput
                          value={String(item.sliderStep ?? 1)}
                          onChangeText={(value) => updateItem(item.id, { sliderStep: Number(value) || 1 })}
                          keyboardType="number-pad"
                          style={styles.miniInput}
                        />
                      </View>
                    </View>
                  ) : null}
                </View>
              ))}
            </ScrollView>

            <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
              <PrimaryButton
                title="Сохранить цель"
                disabled={!canSave}
                onPress={() => {
                  onSave({
                    title: title.trim(),
                    items,
                  });
                }}
              />
              <Pressable onPress={attemptClose} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Отменить</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={discardConfirmVisible}
        title="Отменить изменения?"
        message="Несохранённая структура цели будет потеряна."
        confirmLabel="Отменить"
        cancelLabel="Продолжить"
        destructive
        onConfirm={() => {
          setDiscardConfirmVisible(false);
          onClose();
        }}
        onCancel={() => setDiscardConfirmVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '92%',
    backgroundColor: colors.surfaceElevated,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  headerCopy: {
    flex: 1,
    gap: 4,
  },
  headerTitle: {
    color: colors.textPrimary,
    ...typography.h2,
  },
  headerSubtitle: {
    color: colors.textSecondary,
    ...typography.caption,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  closeButtonText: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 18,
    fontWeight: '700',
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  field: {
    gap: spacing.sm,
  },
  label: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  input: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
  },
  itemsHeader: {
    gap: spacing.sm,
  },
  addRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  addChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.orbit,
    backgroundColor: 'rgba(77,141,255,0.1)',
  },
  addChipText: {
    color: colors.accent,
    ...typography.caption,
    fontWeight: '700',
  },
  emptyHint: {
    color: colors.textMuted,
    ...typography.caption,
  },
  itemCard: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(77,141,255,0.14)',
  },
  typeBadgeText: {
    color: colors.accent,
    ...typography.caption,
    fontWeight: '700',
  },
  removeText: {
    color: colors.danger,
    ...typography.caption,
    fontWeight: '700',
  },
  sliderFields: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sliderField: {
    flex: 1,
    gap: 4,
  },
  miniLabel: {
    color: colors.textSecondary,
    ...typography.caption,
  },
  miniInput: {
    minHeight: 42,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  cancelButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
  },
  cancelButtonText: {
    color: colors.textSecondary,
    ...typography.body,
    fontWeight: '600',
  },
});