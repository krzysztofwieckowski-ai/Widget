import type { Language } from '../types';
import { en, type Translation } from './en';
import { ar } from './ar';
import { mvpEn, type MvpText } from './mvp.en';
import { mvpAr } from './mvp.ar';

export type { Translation, MvpText };

export const translations: Record<Language, Translation> = { en, ar };

/** Texts of the MVP Admin panel and Partner panel. */
export const mvpTranslations: Record<Language, MvpText> = { en: mvpEn, ar: mvpAr };

export function getDirection(language: Language): 'rtl' | 'ltr' {
  return language === 'ar' ? 'rtl' : 'ltr';
}
