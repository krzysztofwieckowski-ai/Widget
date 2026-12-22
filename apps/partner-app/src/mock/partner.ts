import type { Consultant, Partner } from '../types';
import { initialConsultants } from './companies';

/** Signed in when the email does not belong to any consultant (keeps "any email works" for demos). */
const fallbackConsultant = initialConsultants[0];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Demo shortcuts: these login names work instead of an email. */
const ADMIN_LOGIN = 'admin';
const PARTNER_LOGIN = 'partner';

/** Why a login is rejected (the Partner Portal shows a different message for each). */
export type LoginFailure = 'invalid' | 'locked';

export type LoginResult = { role: 'admin' } | { role: 'partner'; partner: Partner } | null;

export function isValidEmail(email: string) {
  return EMAIL_PATTERN.test(email.trim());
}

/**
 * Mock login, no real authentication (any non-empty password):
 * - "admin" + any password → admin panel
 * - "partner" + any password → Partner Portal, as the demo consultant
 * - any other valid email + any password → Partner Portal, as the consultant with that email,
 *   or as the demo consultant (with the typed email) when no consultant has it.
 */
export function authenticate(login: string, password: string, consultants: Consultant[]): LoginResult {
  const trimmed = login.trim();
  if (password.length === 0) return null;
  if (trimmed.toLowerCase() === ADMIN_LOGIN) return { role: 'admin' };
  // After login the Partner is Offline until they switch to Available (MWA-722).
  const demoPartner = consultants.find((c) => c.id === fallbackConsultant.id) ?? fallbackConsultant;
  if (trimmed.toLowerCase() === PARTNER_LOGIN) {
    return { role: 'partner', partner: { ...demoPartner, status: 'OFFLINE' } };
  }
  if (!isValidEmail(trimmed)) return null;

  const consultant = consultants.find((c) => c.email.toLowerCase() === trimmed.toLowerCase());
  // A Partner without a password (Invited / Link expired) cannot log in: same error as wrong credentials (MWA-644).
  if (consultant && !consultant.passwordSet) return null;
  const base = consultant ?? { ...demoPartner, email: trimmed };
  return { role: 'partner', partner: { ...base, status: 'OFFLINE' } };
}
