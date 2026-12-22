import type { Language } from '../types';

export function formatDuration(totalSeconds: number) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

// Gregorian calendar and Latin digits in both languages, so dates match the call timer.
const LOCALES: Record<Language, string> = {
  en: 'en-GB',
  ar: 'ar-SA-u-ca-gregory-nu-latn',
};

export function formatDate(isoDate: string, language: Language, withYear = true) {
  return new Intl.DateTimeFormat(LOCALES[language], {
    day: '2-digit',
    month: 'short',
    ...(withYear && { year: 'numeric' }),
  }).format(new Date(isoDate));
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

/** "22 Dec 2026, 10:42" — date and 24-hour time (the demo treats local time as KSA time). */
export function formatDateTime(isoDate: string, language: Language) {
  const date = new Date(isoDate);
  const day = new Intl.DateTimeFormat(LOCALES[language], { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
  const time = new Intl.DateTimeFormat(LOCALES[language], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date);
  return `${day}${language === 'ar' ? '، ' : ', '}${time}`;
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
