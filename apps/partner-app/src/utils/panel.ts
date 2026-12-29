import type { Consultant, Language, PartnerAccountStatus, WorkingHours } from '../types';
import { formatDays } from './format';

/** Invitation link validity (MWA-672). */
export const INVITATION_VALIDITY_HOURS = 48;

/** Partner status on the list, worked out like the backend does (MWA-712, MWA-715). */
export function partnerAccountStatus(partner: Consultant, now = Date.now()): PartnerAccountStatus {
  if (partner.deactivated) return 'DEACTIVATED';
  if (partner.passwordSet) return 'ACTIVE';
  const expiresAt = new Date(partner.invitationSentAt).getTime() + INVITATION_VALIDITY_HOURS * 3_600_000;
  return now > expiresAt ? 'LINK_EXPIRED' : 'INVITED';
}

/** "Full time" or "Sun–Thu, 08:00–16:00". */
export function formatWorkingHours(hours: WorkingHours | null, language: Language, fullTimeLabel: string, notSetLabel = '–') {
  if (!hours) return notSetLabel;
  if (hours.mode === 'FULL_TIME') return fullTimeLabel;
  // The time range is isolated as left-to-right text, so "08:00–16:00" is not reversed in Arabic.
  const separator = language === 'ar' ? '، ' : ', ';
  return `${formatDays(hours.days, language)}${separator}\u2066${hours.from}–${hours.to}\u2069`;
}

/** Is the given moment inside the working hours (demo: local time = KSA time)? */
export function isWithinWorkingHours(hours: WorkingHours | null, at = new Date()) {
  if (!hours) return false;
  if (hours.mode === 'FULL_TIME') return true;
  if (!hours.days.includes(at.getDay())) return false;
  const minutes = at.getHours() * 60 + at.getMinutes();
  const toMinutes = (time: string) => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  };
  return minutes >= toMinutes(hours.from) && minutes < toMinutes(hours.to);
}

/** Validation rules from MWA-718 / MWA-672 (the backend checks them again). */
export const PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  /** E.164, e.g. +966501234567. */
  phone: /^\+[1-9]\d{1,14}$/,
  /** 1–999999999, no leading zeros. */
  officeNumber: /^[1-9]\d{0,8}$/,
  website: /^https:\/\/\S+\.\S+$/,
  /** 10 digits starting with 7. */
  unn: /^7\d{9}$/,
  /** Letters (also Arabic), spaces, apostrophes and hyphens, 2–100 characters. */
  personName: /^[\p{L}][\p{L}\s'’-]{1,99}$/u,
};

/** Downloads rows as a CSV file that opens in Excel with Arabic names shown correctly (UTF-8 with BOM). */
export function downloadCsv(fileName: string, header: string[], rows: (string | number)[][]) {
  const escape = (value: string | number) => {
    const text = String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const csv = [header, ...rows].map((row) => row.map(escape).join(',')).join('\r\n');
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** Items of one page (1-based) and the number of pages. */
export function paginate<T>(items: T[], page: number, pageSize: number) {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  return { pageItems: items.slice((current - 1) * pageSize, current * pageSize), pageCount, current };
}

/** "2026-12-22" for date inputs. */
export function toDateInput(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
