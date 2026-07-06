import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppState } from '../app/appContext';
import { colors, radius, spacing, typography } from '../../shared/config/theme';
import type { ActivityCategory } from '../../shared/types/models';
import type { CategoryInput } from '../../shared/lib/storage';
import { CategoryEditorModal } from '../../shared/ui/CategoryEditorModal';
import { CollapsibleSection } from '../../shared/ui/CollapsibleSection';
import { ConfirmDialog } from '../../shared/ui/ConfirmDialog';
import { FadeInView } from '../../shared/ui/FadeInView';
import { PrimaryButton } from '../../shared/ui/PrimaryButton';

export function ActivitiesSection() {
  const { categories, createCategory, updateCategory, deleteCategory } = useAppState();
  const [editorVisible, setEditorVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ActivityCategory | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<ActivityCategory | null>(null);

  const openCreate = () => {
    setEditingCategory(null);
    setEditorVisible(true);
  };

  const openEdit = (category: ActivityCategory) => {
    setEditingCategory(category);
    setEditorVisible(true);
  };

  const closeEditor = () => {
    setEditorVisible(false);
    setEditingCategory(null);
  };

  const handleSave = (input: CategoryInput) => {
    if (editingCategory) {
      void updateCategory(editingCategory.id, input);
    } else {
      void createCategory(input);
    }
    closeEditor();
  };

  const openDeleteConfirm = (category: ActivityCategory) => {
    setDeletingCategory(category);
  };

  const closeDeleteConfirm = () => {
    setDeletingCategory(null);
  };

  const handleDelete = () => {
    if (!deletingCategory) {
      return;
    }
    void deleteCategory(deletingCategory.id);
    closeDeleteConfirm();
  };

  return (
    <>
      <FadeInView delay={40} translateY={18}>
        <CollapsibleSection
          title="Активности"
          subtitle="Нажми на строку, чтобы изменить."
          infoTitle="Активности"
          infoMessage="Категории для check-in и «Сегодня». Можно добавлять свои, менять иконку, цвет и тип. Прошлые слоты редактируются во вкладке «Сегодня»."
          badge={`${categories.length}`}
          defaultExpanded={false}
        >
          <View style={styles.list}>
            {categories.map((category) => (
              <View key={category.id} style={styles.item}>
                <Pressable
                  onPress={() => openEdit(category)}
                  style={({ pressed }) => [styles.itemMain, pressed && styles.itemPressed]}
                >
                  <View style={[styles.iconWrap, { backgroundColor: `${category.color}24` }]}>
                    <Text style={styles.icon}>{category.icon}</Text>
                  </View>
                  <View style={styles.itemCopy}>
                    <Text style={styles.itemTitle}>{category.title}</Text>
                    <Text style={styles.itemMeta}>{category.isProductive ? 'Фокус' : 'Фон дня'}</Text>
                  </View>
                </Pressable>
                <View style={styles.actions}>
                  <Pressable
                    onPress={() => openEdit(category)}
                    hitSlop={8}
                    style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
                  >
                    <Text style={styles.iconButtonText}>✎</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => openDeleteConfirm(category)}
                    hitSlop={8}
                    style={({ pressed }) => [styles.iconButton, styles.deleteButton, pressed && styles.iconButtonPressed]}
                  >
                    <Text style={[styles.iconButtonText, styles.deleteText]}>✕</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
          <PrimaryButton title="Добавить активность" onPress={openCreate} />
        </CollapsibleSection>
      </FadeInView>

      <CategoryEditorModal
        visible={editorVisible}
        category={editingCategory}
        onClose={closeEditor}
        onSave={handleSave}
      />

      <ConfirmDialog
        visible={!!deletingCategory}
        title="Удалить активность?"
        message={
          deletingCategory
            ? `«${deletingCategory.title}» исчезнет из списка. Слоты с этой меткой станут пустыми и их можно будет поправить во вкладке «Сегодня».`
            : ''
        }
        confirmLabel="Удалить"
        destructive
        onConfirm={handleDelete}
        onCancel={closeDeleteConfirm}
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.xs,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
  },
  itemPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 20,
  },
  itemCopy: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  itemMeta: {
    color: colors.textSecondary,
    ...typography.caption,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconButtonPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
  deleteButton: {
    borderColor: 'rgba(255,77,94,0.24)',
    backgroundColor: 'rgba(255,77,94,0.08)',
  },
  iconButtonText: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '600',
  },
  deleteText: {
    color: colors.danger,
  },
});