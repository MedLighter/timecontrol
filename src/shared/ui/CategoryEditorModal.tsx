import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { categoryColorOptions } from '../../entities/activity/categoryColors';
import { activityIconOptions } from '../../entities/activity/activityIcons';
import type { ActivityCategory } from '../types/models';
import type { CategoryInput } from '../lib/storage';
import { colors, radius, spacing, typography } from '../config/theme';
import { ConfirmDialog } from './ConfirmDialog';
import { IconPicker } from './IconPicker';
import { PrimaryButton } from './PrimaryButton';
import { SheetHandle } from './SheetHandle';

type Props = {
  visible: boolean;
  category?: ActivityCategory | null;
  onClose: () => void;
  onSave: (input: CategoryInput) => void;
};

type FormState = {
  title: string;
  icon: string;
  color: string;
  isProductive: boolean;
};

function getInitialState(category?: ActivityCategory | null): FormState {
  return {
    title: category?.title ?? '',
    icon: category?.icon ?? activityIconOptions[0],
    color: category?.color ?? categoryColorOptions[0],
    isProductive: category?.isProductive ?? true,
  };
}

function isFormDirty(current: FormState, initial: FormState) {
  return (
    current.title.trim() !== initial.title.trim() ||
    current.icon !== initial.icon ||
    current.color !== initial.color ||
    current.isProductive !== initial.isProductive
  );
}

export function CategoryEditorModal({ visible, category, onClose, onSave }: Props) {
  const insets = useSafeAreaInsets();
  const [initial, setInitial] = useState<FormState>(() => getInitialState(category));
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState<string>(activityIconOptions[0]);
  const [color, setColor] = useState<string>(categoryColorOptions[0]);
  const [isProductive, setIsProductive] = useState(true);
  const [discardConfirmVisible, setDiscardConfirmVisible] = useState(false);

  useEffect(() => {
    if (!visible) {
      setDiscardConfirmVisible(false);
      return;
    }

    const snapshot = getInitialState(category);
    setInitial(snapshot);
    setTitle(snapshot.title);
    setIcon(snapshot.icon);
    setColor(snapshot.color);
    setIsProductive(snapshot.isProductive);
  }, [category, visible]);

  const current = useMemo(
    () => ({
      title,
      icon,
      color,
      isProductive,
    }),
    [color, icon, isProductive, title],
  );

  const dirty = isFormDirty(current, initial);
  const canSave = title.trim().length > 0;

  const attemptClose = () => {
    if (!dirty) {
      onClose();
      return;
    }

    setDiscardConfirmVisible(true);
  };

  const confirmDiscard = () => {
    setDiscardConfirmVisible(false);
    onClose();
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
              <Text style={styles.headerTitle}>{category ? 'Редактировать' : 'Новая активность'}</Text>
              <Text style={styles.headerSubtitle}>Изменения появятся в check-in и «Сегодня».</Text>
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
            nestedScrollEnabled
          >
            <View style={styles.field}>
              <Text style={styles.label}>Название</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Например: Встречи"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
              />
            </View>

            <IconPicker value={icon} onChange={setIcon} />

            <View style={styles.field}>
              <Text style={styles.label}>Цвет</Text>
              <View style={styles.colorRow}>
                {categoryColorOptions.map((option) => (
                  <Pressable
                    key={option}
                    onPress={() => setColor(option)}
                    style={[
                      styles.colorDot,
                      { backgroundColor: option },
                      color === option && styles.colorDotSelected,
                    ]}
                  />
                ))}
              </View>
            </View>

            <View style={styles.switchRow}>
              <View style={styles.switchCopy}>
                <Text style={styles.label}>Продуктивная</Text>
                <Text style={styles.hint}>Учитывается в аналитике как фокусное время.</Text>
              </View>
              <Switch
                value={isProductive}
                onValueChange={setIsProductive}
                trackColor={{ false: colors.surfaceMuted, true: 'rgba(77,141,255,0.45)' }}
                thumbColor={isProductive ? colors.accent : colors.textMuted}
              />
            </View>

            <View style={styles.preview}>
              <View style={[styles.previewIcon, { backgroundColor: `${color}24` }]}>
                <Text style={styles.previewIconText}>{icon}</Text>
              </View>
              <View style={styles.previewCopy}>
                <Text style={styles.previewTitle}>{title.trim() || 'Название активности'}</Text>
                <Text style={styles.hint}>{isProductive ? 'Фокус' : 'Фон дня'}</Text>
              </View>
            </View>
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
            <PrimaryButton
              title={category ? 'Сохранить' : 'Добавить'}
              disabled={!canSave}
              onPress={() => {
                onSave({
                  title: title.trim(),
                  icon,
                  color,
                  isProductive,
                });
              }}
            />
            <Pressable onPress={attemptClose} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Отменить редактирование</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>

    <ConfirmDialog
      visible={discardConfirmVisible}
      title="Отменить редактирование?"
      message="Все несохранённые изменения будут потеряны."
      confirmLabel="Отменить"
      cancelLabel="Продолжить"
      destructive
      onConfirm={confirmDiscard}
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
  hint: {
    color: colors.textSecondary,
    ...typography.caption,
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
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorDotSelected: {
    borderColor: colors.textPrimary,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  switchCopy: {
    flex: 1,
    gap: 4,
  },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  previewIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewIconText: {
    fontSize: 24,
  },
  previewCopy: {
    flex: 1,
    gap: 2,
  },
  previewTitle: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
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