import type { AvailabilityHours, Language } from '../types';

// Latin digits in Arabic too, like the rest of the app.
const LOCALES: Record<Language, string> = { en: 'en-GB', ar: 'ar-SA-u-ca-gregory-nu-latn' };

/** Days in the order the admin picks them: Sunday first (the week of the target market starts on Sunday). */
export const WEEK_DAYS = [0, 1, 2, 3, 4, 5, 6];

export function weekdayName(day: number, language: Language) {
  // 2 January 2000 was a Sunday.
  return new Intl.DateTimeFormat(LOCALES[language], { weekday: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2000, 0, 2 + day)),
  );
}

/** "Sunday – Thursday" for consecutive days, otherwise a comma-separated list. */
export function formatDays(daysInput: number[], language: Language) {
  const days = [...daysInput].sort((a, b) => a - b);
  const consecutive = days.every((day, i) => i === 0 || day === days[i - 1] + 1);
  if (days.length > 2 && consecutive) {
    return `${weekdayName(days[0], language)} – ${weekdayName(days[days.length - 1], language)}`;
  }
  return days.map((day) => weekdayName(day, language)).join(language === 'ar' ? '، ' : ', ');
}

/** "08:00 – 16:00" (the times are always left-to-right). */
export function formatHours(hours: AvailabilityHours) {
  return `${hours.start} – ${hours.end}`;
}
