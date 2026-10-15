export type Language = 'ar' | 'en';

/**
 * The steps inside the widget, in order. "Closed" is tracked separately (isOpen).
 * The call itself (waiting, video call, ended, unavailable) happens on the separate call page.
 */
export type Step = 'welcome' | 'preference' | 'request';

/** Optional preference of the PwD for the translator (a preference, not a guarantee). */
export type TranslatorGender = 'any' | 'female' | 'male';

/** Why a call ended without the PwD ending it. */
export type CallEndReason = 'PARTNER_LEFT' | 'TRANSLATOR_LEFT' | 'CONNECTION_LOST';
