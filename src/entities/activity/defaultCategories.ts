import type { ActivityCategory } from '../../shared/types/models';

export const defaultCategories: ActivityCategory[] = [
  { id: 'work', title: 'Работа', icon: '💼', color: '#4D8DFF', isProductive: true, isDefault: true },
  { id: 'code', title: 'Код', icon: '⌨️', color: '#7C5CFF', isProductive: true, isDefault: true },
  { id: 'study', title: 'Учеба', icon: '📚', color: '#36D399', isProductive: true, isDefault: true },
  { id: 'road', title: 'Дорога', icon: '🚇', color: '#5AA9E6', isProductive: false, isDefault: true },
  { id: 'food', title: 'Еда', icon: '🍽️', color: '#FFB020', isProductive: false, isDefault: true },
  { id: 'gym', title: 'Зал', icon: '🏋️', color: '#FF8A4C', isProductive: true, isDefault: true },
  { id: 'billiards', title: 'Бильярд', icon: '🎱', color: '#3DD9B4', isProductive: false, isDefault: true },
  { id: 'youtube', title: 'YouTube', icon: '▶️', color: '#FF4D5E', isProductive: false, isDefault: true },
  { id: 'social', title: 'Соцсети', icon: '📱', color: '#EC4899', isProductive: false, isDefault: true },
  { id: 'sleep', title: 'Сон', icon: '😴', color: '#6772E5', isProductive: true, isDefault: true },
  { id: 'rest', title: 'Отдых', icon: '🌙', color: '#14B8A6', isProductive: false, isDefault: true },
  { id: 'wasted', title: 'Тупил', icon: '🫠', color: '#F97316', isProductive: false, isDefault: true },
  { id: 'other', title: 'Другое', icon: '✨', color: '#94A3B8', isProductive: false, isDefault: true },
];
