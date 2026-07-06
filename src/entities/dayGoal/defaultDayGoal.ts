import type { DayGoalTemplate } from '../../shared/types/models';

export const defaultDayGoalTemplate: DayGoalTemplate = {
  title: 'Фокус дня',
  items: [
    { id: 'goal-main', type: 'checkbox', label: 'Сделал главное за день' },
    { id: 'goal-energy', type: 'slider', label: 'Энергия', sliderMin: 0, sliderMax: 10, sliderStep: 1 },
    { id: 'goal-mood', type: 'slider', label: 'Настроение', sliderMin: 0, sliderMax: 10, sliderStep: 1 },
  ],
};