import type { Language } from './types';

/**
 * Mock working hours of the partner (the establishment that embeds the widget).
 * In a real system they come from the establishment settings in the Admin Panel.
 * Outside these hours the widget does not offer a call (see OutsideHoursScreen).
 */
export type WorkingHours = {
  /** Days of the week, 0 = Sunday … 6 = Saturday. */
  days: number[];
  /** 24-hour "HH:mm". */
  start: string;
  end: string;
};

export const workingHours: WorkingHours = {
  days: [0, 1, 2, 3, 4], // Sunday to Thursday
  start: '08:00',
  end: '16:00',
};

// Latin digits in Arabic too, like the rest of the widget ("3 مشاركين").
const locale = (language: Language) => (language === 'ar' ? 'ar-u-nu-latn' : 'en');

function formatTime(hhmm: string, language: Language): string {
  const [hour, minute] = hhmm.split(':').map(Number);
  return new Intl.DateTimeFormat(locale(language), {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2000, 0, 1, hour, minute)));
}

function weekdayName(day: number, language: Language): string {
  // 2 January 2000 was a Sunday.
  return new Intl.DateTimeFormat(locale(language), { weekday: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2000, 0, 2 + day)),
  );
}

/** "Sunday – Thursday" for consecutive days, otherwise a comma-separated list. */
export function formatWorkingDays(language: Language, hours: WorkingHours = workingHours): string {
  const days = [...hours.days].sort((a, b) => a - b);
  const consecutive = days.every((day, i) => i === 0 || day === days[i - 1] + 1);
  if (days.length > 2 && consecutive) {
    return `${weekdayName(days[0], language)} – ${weekdayName(days[days.length - 1], language)}`;
  }
  return days.map((day) => weekdayName(day, language)).join(language === 'ar' ? '، ' : ', ');
}

/** "8:00 AM – 4:00 PM" (Arabic: "من 8:00 ص إلى 4:00 م", words keep the range in the right order in RTL text). */
export function formatWorkingTime(language: Language, hours: WorkingHours = workingHours): string {
  const start = formatTime(hours.start, language);
  const end = formatTime(hours.end, language);
  return language === 'ar' ? `من ${start} إلى ${end}` : `${start} – ${end}`;
}
