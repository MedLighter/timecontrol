import { StyleSheet, Switch, Text, View } from 'react-native';

import { ActivitiesSection } from '../features/activities/ActivitiesSection';
import { useAppState } from '../features/app/appContext';
import { getAggressionPreview } from '../features/notifications/notificationService';
import { colors, spacing, typography } from '../shared/config/theme';
import { aggressionMeta } from '../shared/lib/slotLabels';
import type { AggressionLevel } from '../shared/types/models';
import { AnimatedSegment } from '../shared/ui/AnimatedSegment';
import { AppScreen } from '../shared/ui/AppScreen';
import { FadeInView } from '../shared/ui/FadeInView';
import { GlassCard } from '../shared/ui/GlassCard';
import { InfoButton } from '../shared/ui/InfoButton';
import { Pill } from '../shared/ui/Pill';
import { PrimaryButton } from '../shared/ui/PrimaryButton';
import { SectionTitle } from '../shared/ui/SectionTitle';

const aggressionLevels: AggressionLevel[] = ['soft', 'normal', 'hard', 'insane'];
const startHourOptions = [6, 7, 8, 9, 10];
const endHourOptions = [21, 22, 23, 24];
const slotDurationOptions = [15, 30, 45, 60];

export function SettingsScreen() {
  const { settings, patchSettings, wipeData, notificationStatus } = useAppState();

  if (!settings) {
    return null;
  }

  const nextReminderOffsets = getAggressionPreview(settings.aggressionLevel);
  const notificationGranted = notificationStatus === 'granted';

  return (
    <AppScreen>
      <FadeInView delay={20} translateY={18}>
        <SectionTitle
          eyebrow="Конфигурация"
          title="Настройки"
          subtitle="Регулируй, насколько мягко или жёстко приложение возвращает тебя в день."
        />
      </FadeInView>

      <ActivitiesSection />

      {[
        <GlassCard key="toggles" style={styles.cardGap}>
          <SettingRow
            title="Напоминания о слотах"
            infoTitle="Напоминания о слотах"
            infoMessage="Когда включено, приложение планирует push-напоминания в конце каждого слота и догоняющие повторы по уровню агрессивности. Слоты, check-in и Today продолжают работать и при выключении."
            action={
              <Switch
                value={settings.trackingEnabled}
                onValueChange={(value) => void patchSettings({ trackingEnabled: value })}
                trackColor={{ false: colors.surfaceMuted, true: 'rgba(77,141,255,0.45)' }}
                thumbColor={settings.trackingEnabled ? colors.accent : colors.textMuted}
              />
            }
          />
          <View style={styles.divider} />
          <SettingRow
            title="Вибрация"
            action={
              <Switch
                value={settings.vibrationEnabled}
                onValueChange={(value) => void patchSettings({ vibrationEnabled: value })}
                trackColor={{ false: colors.surfaceMuted, true: 'rgba(77,141,255,0.45)' }}
                thumbColor={settings.vibrationEnabled ? colors.accent : colors.textMuted}
              />
            }
          />
          <View style={styles.divider} />
          <SettingRow
            title="Звук"
            action={
              <Switch
                value={settings.soundEnabled}
                onValueChange={(value) => void patchSettings({ soundEnabled: value })}
                trackColor={{ false: colors.surfaceMuted, true: 'rgba(77,141,255,0.45)' }}
                thumbColor={settings.soundEnabled ? colors.accent : colors.textMuted}
              />
            }
          />
        </GlassCard>,
        <GlassCard key="notifications">
          <SettingHeader
            title="Уведомления"
            infoTitle="Уведомления"
            infoMessage="Приложение использует локальные напоминания для check-in. Нужно системное разрешение Android, иначе уведомления не появятся даже при включённых напоминаниях о слотах."
          />
          <Pill
            label={notificationGranted ? 'Разрешение выдано' : 'Разрешение не выдано'}
            color={notificationGranted ? colors.success : colors.warning}
            backgroundColor={notificationGranted ? 'rgba(54,211,153,0.14)' : 'rgba(255,176,32,0.14)'}
          />
          <Text style={styles.metaText}>
            Повторы ({aggressionMeta[settings.aggressionLevel].label}): {nextReminderOffsets.join(', ')} мин.
          </Text>
        </GlassCard>,
        <GlassCard key="aggression">
          <SettingHeader
            title="Агрессивность"
            infoTitle="Агрессивность"
            infoMessage="Чем выше уровень, тем больше повторных догоняющих напоминаний после окончания слота. Мягко — одно, Максимум — до четырёх."
          />
          <View style={styles.segmented}>
            {aggressionLevels.map((level) => (
              <AnimatedSegment
                key={level}
                label={aggressionMeta[level].label}
                active={settings.aggressionLevel === level}
                onPress={() => void patchSettings({ aggressionLevel: level })}
              />
            ))}
          </View>
          <Text style={styles.metaText}>{aggressionMeta[settings.aggressionLevel].hint}</Text>
        </GlassCard>,
        <GlassCard key="start">
          <SettingHeader
            title="Начало дня"
            infoTitle="Начало дня"
            infoMessage="Время, с которого начинают генерироваться слоты. Уже сохранённые слоты не переписываются — новое значение применится к следующим дням."
          />
          <View style={styles.segmented}>
            {startHourOptions.map((hour) => (
              <AnimatedSegment
                key={hour}
                label={`${hour}:00`}
                active={settings.startHour === hour}
                onPress={() => void patchSettings({ startHour: hour })}
              />
            ))}
          </View>
        </GlassCard>,
        <GlassCard key="end">
          <SettingHeader
            title="Конец дня"
            infoTitle="Конец дня"
            infoMessage="Время, до которого в дне создаются слоты. Новые дни будут строиться по обновлённому расписанию."
          />
          <View style={styles.segmented}>
            {endHourOptions.map((hour) => (
              <AnimatedSegment
                key={hour}
                label={`${hour}:00`}
                active={settings.endHour === hour}
                onPress={() => void patchSettings({ endHour: hour })}
              />
            ))}
          </View>
        </GlassCard>,
        <GlassCard key="duration">
          <SettingHeader
            title="Длительность слота"
            infoTitle="Длительность слота"
            infoMessage="Длина одного блока времени для check-in. Меньше слот — чаще отметки, больше — реже, но длиннее интервалы."
          />
          <View style={styles.segmented}>
            {slotDurationOptions.map((minutes) => (
              <AnimatedSegment
                key={minutes}
                label={`${minutes} мин`}
                active={settings.slotDurationMinutes === minutes}
                onPress={() => void patchSettings({ slotDurationMinutes: minutes })}
              />
            ))}
          </View>
        </GlassCard>,
      ].map((card, index) => (
        <FadeInView key={index} delay={Math.min(70 + index * 40, 360)} translateY={22} scaleFrom={0.98}>
          {card}
        </FadeInView>
      ))}

      <FadeInView delay={400} translateY={24}>
        <PrimaryButton title="Сбросить все данные" danger onPress={() => void wipeData()} />
      </FadeInView>
    </AppScreen>
  );
}

type SettingHeaderProps = {
  title: string;
  infoTitle: string;
  infoMessage: string;
};

function SettingHeader({ title, infoTitle, infoMessage }: SettingHeaderProps) {
  return (
    <View style={styles.headerRow}>
      <Text style={styles.blockTitle}>{title}</Text>
      <InfoButton title={infoTitle} message={infoMessage} />
    </View>
  );
}

type SettingRowProps = {
  title: string;
  action: React.ReactNode;
  infoTitle?: string;
  infoMessage?: string;
};

function SettingRow({ title, action, infoTitle, infoMessage }: SettingRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.rowTitleWrap}>
        <Text style={styles.rowTitle}>{title}</Text>
        {infoTitle && infoMessage ? <InfoButton title={infoTitle} message={infoMessage} /> : null}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  cardGap: {
    gap: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 44,
  },
  rowTitleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowTitle: {
    color: colors.textPrimary,
    ...typography.body,
    flexShrink: 1,
  },
  blockTitle: {
    color: colors.textPrimary,
    ...typography.body,
    fontWeight: '700',
    flex: 1,
  },
  metaText: {
    color: colors.textSecondary,
    ...typography.caption,
  },
  segmented: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});