import { DayOfWeek } from '../models';

const JS_DAY_TO_ENUM: DayOfWeek[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const getDayOfWeek = (date: Date = new Date()): DayOfWeek => {
  return JS_DAY_TO_ENUM[date.getDay()];
};

export const formatDateKey = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getDateKeyDaysAgo = (daysAgo: number, reference: Date = new Date()): string => {
  const copy = new Date(reference);
  copy.setDate(copy.getDate() - daysAgo);
  return formatDateKey(copy);
};

export const buildDateKeyRange = (days: number, reference: Date = new Date()): string[] => {
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    keys.push(getDateKeyDaysAgo(i, reference));
  }
  return keys;
};
