import type { Language } from '../types';

export function formatDuration(totalSeconds: number) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

// Gregorian calendar and Latin digits in both languages, so dates match the call timer.
export const LOCALES: Record<Language, string> = {
  en: 'en-GB',
  ar: 'ar-SA-u-ca-gregory-nu-latn',
};

/** Agreed date format in the whole app: "28.12.2026" (same as the date fields). Works on "YYYY-MM-DD" or a full ISO string. */
export function formatDate(isoDate: string, _language?: Language) {
  const [year, month, day] = isoDate.slice(0, 10).split('-');
  return `${day}.${month}.${year}`;
}

/** "10:42" — 24-hour time from an ISO string. */
export function formatTime(isoDate: string) {
  return isoDate.slice(11, 16);
}

/** Arabic name when the app is in Arabic and one exists (seeded mock data); otherwise the single name. */
export function displayName(entity: { name: string; nameAr?: string }, language: Language) {
  return language === 'ar' && entity.nameAr ? entity.nameAr : entity.name;
}

/** Long durations for statistics, e.g. "2 h 14 min" or "8 min 32 s" (unit words come from i18n). */
export function formatLongDuration(
  totalSeconds: number,
  units: { hoursMinutes: (h: number, m: number) => string; minutesSeconds: (m: number, s: number) => string },
) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0 ? units.hoursMinutes(hours, minutes) : units.minutesSeconds(minutes, seconds);
}

/** "2026-09" → "September 2026" (month and year only, for the monthly report). */
export function formatMonth(monthKey: string, language: Language) {
  const [year, month] = monthKey.split('-').map(Number);
  return new Intl.DateTimeFormat(LOCALES[language], { month: 'long', year: 'numeric' }).format(new Date(year, month - 1, 1));
}

/** "28.12.2026, 10:42" — agreed date format and 24-hour time (the demo treats local time as KSA time). */
export function formatDateTime(isoDate: string, _language?: Language) {
  return `${formatDate(isoDate)}, ${formatTime(isoDate)}`;
}

/** Short weekday names, Sunday first. */
export function weekdayNames(language: Language) {
  // 2023-01-01 was a Sunday.
  return Array.from({ length: 7 }, (_, day) =>
    new Intl.DateTimeFormat(LOCALES[language], { weekday: 'short' }).format(new Date(2023, 0, 1 + day)),
  );
}

/** "Sun–Thu" for consecutive days, otherwise a comma-separated list. */
export function formatDays(days: number[], language: Language) {
  const names = weekdayNames(language);
  const sorted = [...days].sort((a, b) => a - b);
  const consecutive = sorted.every((day, index) => index === 0 || day === sorted[index - 1] + 1);
  if (sorted.length > 2 && consecutive) return `${names[sorted[0]]}–${names[sorted[sorted.length - 1]]}`;
  return sorted.map((day) => names[day]).join(language === 'ar' ? '، ' : ', ');
}

/** "08:15" or "1 min 30 s"-style short duration for tables: "9 min 12 s". */
export function formatShortDuration(totalSeconds: number, units: { minutesSeconds: (m: number, s: number) => string }) {
  return units.minutesSeconds(Math.floor(totalSeconds / 60), totalSeconds % 60);
}
