export type Language = 'ar' | 'en';

/**
 * The steps inside the widget, in order. "Closed" is tracked separately (isOpen).
 * The call itself (waiting, video call, ended, unavailable) happens on the separate call page.
 */
export type Step = 'welcome' | 'translator';

/** The customer's preference for the sign language translator, chosen before the call. */
export type TranslatorGender = 'female' | 'male' | 'any';

/** Why a call ended without the customer ending it (demo buttons on the call page). */
export type CallEndReason = 'PARTNER_LEFT' | 'TRANSLATOR_LEFT' | 'CONNECTION_LOST';
