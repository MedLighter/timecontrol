import { useIsFocused } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAppState } from '../features/app/appContext';
import { colors, radius, spacing, typography } from '../shared/config/theme';
import { formatSlotTime } from '../shared/lib/time';
import { ActivityPickerPanel } from '../shared/ui/ActivityPickerPanel';
import { AppScreen } from '../shared/ui/AppScreen';
import { GlassCard } from '../shared/ui/GlassCard';
import { PrimaryButton } from '../shared/ui/PrimaryButton';
import { StatusPill } from '../shared/ui/StatusPill';

export function CheckInScreen() {
  const isFocused = useIsFocused();
  const { categories, pendingSlot, saveSlot, settings, syncNow } = useAppState();
  const [selectedId, setSelectedId] = useState<string>('');
  const [note, setNote] = useState('');
  const pulse = useRef(new Animated.Value(0)).current;
  const isMissedBacklog = pendingSlot?.checkInKind === 'missed_backlog';

  useEffect(() => {
    if (isFocused) {
      void syncNow();
    }
  }, [isFocused, syncNow]);

  useEffect(() => {
    setSelectedId('');
    setNote('');
  }, [pendingSlot?.id]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  if (!settings) {
    return null;
  }

  if (!pendingSlot) {
    return (
      <AppScreen scroll={false} style={styles.screen}>
        <View style={styles.emptyWrap}>
          <Text style={styles.eyebrow}>Пауза</Text>
          <Text style={styles.emptyTitle}>Сейчас нечего закрывать</Text>
          <Text style={styles.emptySubtitle}>Когда начнётся следующий блок, он появится здесь.</Text>
          <GlassCard>
            <Text style={styles.emptyEmoji}>☕</Text>
            <Text style={styles.emptyCardTitle}>Всё спокойно</Text>
            <Text style={styles.metricHint}>
              Потерянные слоты и правки прошлых периодов — во вкладке «Сегодня».
            </Text>
          </GlassCard>
        </View>
      </AppScreen>
    );
  }

  return (
    <AppScreen scroll={false} style={styles.screen}>
      <View style={styles.layout}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <View style={styles.eyebrowRow}>
              <Text style={styles.eyebrowStar}>✦</Text>
              <Text style={styles.eyebrow}>{isMissedBacklog ? 'Догоняем' : 'Сейчас'}</Text>
            </View>
            <Text style={styles.headerTitle}>{isMissedBacklog ? 'Пропущенный слот' : 'Текущий слот'}</Text>
          </View>
          <Animated.View
            style={{
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.01] }) }],
            }}
          >
            <GlassCard compact>
              <View style={styles.slotHeader}>
                <StatusPill status={isMissedBacklog ? 'missed' : 'empty'} />
                <Text style={styles.metricLabel}>{formatSlotTime(pendingSlot.startAt, pendingSlot.endAt)}</Text>
              </View>
              <Text style={styles.metricValue}>
                {isMissedBacklog ? 'Время закрыть пропуск' : 'Что происходило?'}
              </Text>
            </GlassCard>
          </Animated.View>
        </View>

        <ActivityPickerPanel categories={categories} selectedId={selectedId} onSelect={setSelectedId} />

        <View style={styles.footer}>
          <GlassCard compact>
            <Text style={styles.inputLabel}>Заметка</Text>
            <TextInput
              placeholder="Коротко, если нужно"
              placeholderTextColor={colors.textMuted}
              multiline
              value={note}
              onChangeText={setNote}
              style={styles.input}
            />
          </GlassCard>
          <PrimaryButton
            title={selectedId ? 'Сохранить слот' : 'Выбери активность'}
            disabled={!selectedId}
            onPress={() => {
              if (!selectedId) {
                return;
              }
              void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              void saveSlot(pendingSlot.id, selectedId, note);
            }}
          />
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  layout: {
    flex: 1,
    gap: spacing.md,
  },
  header: {
    gap: spacing.sm,
  },
  headerCopy: {
    gap: 4,
  },
  eyebrow: {
    color: colors.accent,
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  eyebrowStar: {
    color: colors.star,
    fontSize: 10,
    lineHeight: 12,
  },
  headerTitle: {
    color: colors.textPrimary,
    ...typography.h2,
  },
  slotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  metricLabel: {
    color: colors.textSecondary,
    ...typography.caption,
    fontWeight: '600',
  },
  metricValue: {
    color: colors.textPrimary,
    ...typography.h1,
    fontSize: 26,
    lineHeight: 32,
  },
  footer: {
    gap: spacing.sm,
  },
  inputLabel: {
    color: colors.textPrimary,
    ...typography.caption,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  input: {
    minHeight: 56,
    maxHeight: 88,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceMuted,
    textAlignVertical: 'top',
  },
  emptyWrap: {
    flex: 1,
    gap: spacing.md,
    justifyContent: 'center',
  },
  emptyTitle: {
    color: colors.textPrimary,
    ...typography.h2,
  },
  emptySubtitle: {
    color: colors.textSecondary,
    ...typography.body,
  },
  emptyEmoji: {
    fontSize: 36,
    lineHeight: 42,
  },
  emptyCardTitle: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  metricHint: {
    color: colors.textSecondary,
    ...typography.body,
  },
});