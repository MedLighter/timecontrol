import { useIsFocused } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DayGoalSection } from '../features/dayGoal/DayGoalSection';
import { useAppState } from '../features/app/appContext';
import { colors, radius, spacing, typography } from '../shared/config/theme';
import { formatSlotTime, getCurrentTimelineSlotId } from '../shared/lib/time';
import { slotStatusMeta } from '../shared/lib/slotLabels';
import { ActivityPickerPanel } from '../shared/ui/ActivityPickerPanel';
import { AnimatedProgressBar } from '../shared/ui/AnimatedProgressBar';
import { AppScreen } from '../shared/ui/AppScreen';
import { FadeInView } from '../shared/ui/FadeInView';
import { GlassCard } from '../shared/ui/GlassCard';
import { PrimaryButton } from '../shared/ui/PrimaryButton';
import { SectionTitle } from '../shared/ui/SectionTitle';
import { SheetHandle } from '../shared/ui/SheetHandle';
import { StatChip } from '../shared/ui/StatChip';
import { StatusPill } from '../shared/ui/StatusPill';
import type { TimeSlot } from '../shared/types/models';

const AUTO_SCROLL_DELAY_MS = 1000;
const AUTO_SCROLL_OFFSET = 28;

export function TodayScreen() {
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();
  const { todaySlots, categories, patchSlot, stats, settings, pendingSlot, syncNow } = useAppState();
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [note, setNote] = useState('');
  const sheetLift = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ScrollView>(null);
  const slotOffsets = useRef<Record<string, number>>({});
  const autoScrollDone = useRef(false);

  const currentSlotId = useMemo(() => {
    if (!settings || todaySlots.length === 0) {
      return null;
    }
    return pendingSlot?.id ?? getCurrentTimelineSlotId(todaySlots, settings.slotDurationMinutes);
  }, [pendingSlot?.id, settings, todaySlots]);

  const scrollToCurrentSlot = useCallback(
    (animated = true) => {
      if (!currentSlotId || !scrollRef.current) {
        return false;
      }

      const offset = slotOffsets.current[currentSlotId];
      if (offset === undefined) {
        return false;
      }

      scrollRef.current.scrollTo({
        y: Math.max(0, offset - AUTO_SCROLL_OFFSET),
        animated,
      });
      return true;
    },
    [currentSlotId],
  );

  useEffect(() => {
    if (isFocused) {
      void syncNow();
    } else {
      autoScrollDone.current = false;
    }
  }, [isFocused, syncNow]);

  useEffect(() => {
    if (!isFocused || autoScrollDone.current || !currentSlotId) {
      return;
    }

    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const timer = setTimeout(() => {
      const attemptScroll = (retriesLeft: number) => {
        if (cancelled || autoScrollDone.current) {
          return;
        }

        const scrolled = scrollToCurrentSlot(true);
        if (scrolled) {
          autoScrollDone.current = true;
          return;
        }

        if (retriesLeft > 0) {
          retryTimer = setTimeout(() => attemptScroll(retriesLeft - 1), 120);
        }
      };

      attemptScroll(8);
    }, AUTO_SCROLL_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (retryTimer) {
        clearTimeout(retryTimer);
      }
    };
  }, [currentSlotId, isFocused, scrollToCurrentSlot, todaySlots.length]);

  const daySummary = useMemo(() => {
    const filled = todaySlots.filter((s) => s.status === 'filled').length;
    const missed = todaySlots.filter((s) => s.status === 'missed').length;
    const lost = todaySlots.filter((s) => s.status === 'lost').length;
    const total = todaySlots.length;
    const rate = total === 0 ? 0 : Math.round((filled / total) * 100);
    return { filled, missed, lost, total, rate };
  }, [todaySlots]);

  useEffect(() => {
    setSelectedCategoryId(selectedSlot?.categoryId ?? '');
    setNote(selectedSlot?.note ?? '');
  }, [selectedSlot]);

  useEffect(() => {
    if (!selectedSlot) {
      sheetLift.setValue(0);
      return;
    }

    sheetLift.setValue(1);
    Animated.spring(sheetLift, {
      toValue: 0,
      damping: 18,
      stiffness: 220,
      mass: 0.9,
      useNativeDriver: true,
    }).start();
  }, [selectedSlot, sheetLift]);

  return (
    <AppScreen scrollRef={scrollRef}>
      <FadeInView delay={20} translateY={18}>
        <SectionTitle
          eyebrow="Лента дня"
          title="Сегодня"
          subtitle="Вся хронология и правки прошлых слотов. Check-in показывает только текущий блок."
        />
      </FadeInView>

      {daySummary.total > 0 ? (
        <FadeInView delay={50} translateY={20}>
          <GlassCard>
            <View style={styles.summaryHeader}>
              <Text style={styles.summaryTitle}>Прогресс дня</Text>
              <Text style={styles.summaryRate}>{daySummary.rate}%</Text>
            </View>
            <AnimatedProgressBar progress={stats?.completionRate ?? daySummary.rate} style={styles.summaryProgress} />
            <View style={styles.summaryChips}>
              <StatChip value={daySummary.filled} label="Закрыто" accent={colors.success} />
              <StatChip value={daySummary.missed} label="Пропущено" accent={colors.warning} />
              <StatChip value={daySummary.lost} label="Потеряно" accent={colors.danger} />
            </View>
          </GlassCard>
        </FadeInView>
      ) : null}

      <DayGoalSection />

      {todaySlots.length === 0 ? (
        <FadeInView delay={80}>
          <GlassCard>
            <Text style={styles.emptyTitle}>Слотов пока нет</Text>
            <Text style={styles.emptyHint}>
              Когда начнётся рабочее окно, здесь появится лента 30-минутных блоков.
            </Text>
          </GlassCard>
        </FadeInView>
      ) : (
        todaySlots.map((slot, index) => {
          const category = categories.find((item) => item.id === slot.categoryId);
          const meta = slotStatusMeta[slot.status];
          const isCurrent = slot.id === currentSlotId;
          return (
            <View
              key={slot.id}
              onLayout={(event) => {
                slotOffsets.current[slot.id] = event.nativeEvent.layout.y;
              }}
            >
              <FadeInView delay={Math.min(80 + index * 28, 320)} translateY={22} scaleFrom={0.97}>
                <GlassCard
                  onPress={() => setSelectedSlot(slot)}
                  style={[styles.timelineCard, isCurrent && styles.timelineCardCurrent]}
                >
                <View style={styles.timelineRow}>
                  <View style={[styles.stripe, { backgroundColor: meta.color }]} />
                  <View style={styles.timelineBody}>
                    <View style={styles.row}>
                      <View style={styles.slotMeta}>
                        <Text style={styles.slotTime}>{formatSlotTime(slot.startAt, slot.endAt)}</Text>
                        <StatusPill status={slot.status} />
                      </View>
                      <View
                        style={[
                          styles.badge,
                          { backgroundColor: category ? `${category.color}24` : 'rgba(255,255,255,0.06)' },
                        ]}
                      >
                        <Text style={styles.badgeText}>
                          {category ? `${category.icon} ${category.title}` : 'Не выбрано'}
                        </Text>
                      </View>
                    </View>
                    {slot.note ? (
                      <Text style={styles.note} numberOfLines={2}>
                        {slot.note}
                      </Text>
                    ) : (
                      <Text style={styles.noteMuted}>Без заметки</Text>
                    )}
                  </View>
                </View>
                </GlassCard>
              </FadeInView>
            </View>
          );
        })
      )}

      <Modal visible={!!selectedSlot} transparent animationType="fade" onRequestClose={() => setSelectedSlot(null)}>
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setSelectedSlot(null)} />
          <Animated.View
            style={[
              styles.sheet,
              {
                transform: [
                  {
                    translateY: sheetLift.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 420],
                    }),
                  },
                ],
              },
            ]}
          >
            <SheetHandle />

            <View style={styles.sheetLayout}>
              <View style={styles.sheetHeader}>
                <View style={styles.sheetHeaderCopy}>
                  <View style={styles.eyebrowRow}>
                    <Text style={styles.eyebrowStar}>✦</Text>
                    <Text style={styles.sheetEyebrow}>Правка слота</Text>
                  </View>
                  <Text style={styles.sheetTitle}>Редактировать</Text>
                </View>
                {selectedSlot ? (
                  <GlassCard compact>
                    <View style={styles.slotHeader}>
                      <StatusPill status={selectedSlot.status} />
                      <Text style={styles.slotTimeLabel}>
                        {formatSlotTime(selectedSlot.startAt, selectedSlot.endAt)}
                      </Text>
                    </View>
                    <Text style={styles.slotPrompt}>Что происходило в этот блок?</Text>
                  </GlassCard>
                ) : null}
              </View>

              <ActivityPickerPanel
                categories={categories}
                selectedId={selectedCategoryId}
                onSelect={setSelectedCategoryId}
              />

              <View style={[styles.sheetFooter, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
                <GlassCard compact>
                  <Text style={styles.inputLabel}>Заметка</Text>
                  <TextInput
                    value={note}
                    onChangeText={setNote}
                    multiline
                    placeholder="Коротко, если нужно"
                    placeholderTextColor={colors.textMuted}
                    style={styles.input}
                  />
                </GlassCard>
                <PrimaryButton
                  title="Сохранить изменения"
                  onPress={() => {
                    if (!selectedSlot) {
                      return;
                    }
                    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    void patchSlot(selectedSlot.id, { categoryId: selectedCategoryId || undefined, note: note.trim() });
                    setSelectedSlot(null);
                  }}
                />
                <Pressable onPress={() => setSelectedSlot(null)} style={styles.cancelButton}>
                  <Text style={styles.cancelButtonText}>Отменить</Text>
                </Pressable>
              </View>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  summaryTitle: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  summaryRate: {
    color: colors.accent,
    ...typography.h2,
    fontWeight: '800',
  },
  summaryProgress: {
    marginTop: spacing.sm,
  },
  summaryChips: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  emptyTitle: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  emptyHint: {
    color: colors.textSecondary,
    ...typography.body,
  },
  timelineCard: {
    marginBottom: spacing.md,
  },
  timelineCardCurrent: {
    borderColor: 'rgba(130,180,255,0.45)',
    shadowColor: colors.accent,
    shadowOpacity: 0.2,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  stripe: {
    width: 4,
    borderRadius: radius.pill,
    alignSelf: 'stretch',
    minHeight: 48,
  },
  timelineBody: {
    flex: 1,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  slotMeta: {
    gap: spacing.xs,
    flex: 1,
  },
  slotTime: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
  },
  badge: {
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxWidth: '48%',
  },
  badgeText: {
    color: colors.textPrimary,
    ...typography.caption,
  },
  note: {
    color: colors.textSecondary,
    ...typography.body,
  },
  noteMuted: {
    color: colors.textMuted,
    ...typography.caption,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '88%',
    backgroundColor: colors.surfaceElevated,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  sheetLayout: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  sheetHeader: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  sheetHeaderCopy: {
    gap: 4,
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
  sheetEyebrow: {
    color: colors.accent,
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  sheetTitle: {
    color: colors.textPrimary,
    ...typography.h2,
  },
  slotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  slotTimeLabel: {
    color: colors.textSecondary,
    ...typography.caption,
    fontWeight: '600',
  },
  slotPrompt: {
    color: colors.textPrimary,
    ...typography.h2,
    fontSize: 20,
    lineHeight: 26,
  },
  sheetFooter: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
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