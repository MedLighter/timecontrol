import { colors } from '../config/theme';
import type { AggressionLevel, SlotStatus } from '../types/models';

export const aggressionMeta: Record<AggressionLevel, { label: string; hint: string }> = {
  soft: { label: 'Мягко', hint: '1 повтор' },
  normal: { label: 'Обычно', hint: '2 повтора' },
  hard: { label: 'Жёстко', hint: '3 повтора' },
  insane: { label: 'Максимум', hint: '4 повтора' },
};

export const slotStatusMeta: Record<
  SlotStatus,
  {
    label: string;
    color: string;
    backgroundColor: string;
  }
> = {
  filled: {
    label: 'Закрыт',
    color: colors.success,
    backgroundColor: 'rgba(54,211,153,0.14)',
  },
  empty: {
    label: 'Открыт',
    color: colors.textSecondary,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  missed: {
    label: 'Пропущен',
    color: colors.warning,
    backgroundColor: 'rgba(255,176,32,0.14)',
  },
  lost: {
    label: 'Потерян',
    color: colors.danger,
    backgroundColor: 'rgba(255,77,94,0.14)',
  },
};