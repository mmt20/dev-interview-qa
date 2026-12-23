import { LOCALES, LOCALE_DIRECTION, type Locale } from '@/config/locales';
import type { Direction } from '@/types/i18n';
import en from './dictionaries/en.json';
import ar from './dictionaries/ar.json';

export type Dictionary = typeof en;

export interface LocalizedText {
  en: string;
  ar?: string;
}

const DICTIONARIES: Record<Locale, Dictionary> = { en, ar };

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function getDirection(locale: Locale): Direction {
  return LOCALE_DIRECTION[locale];
}

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

export function pickLocalized(text: LocalizedText, locale: Locale): string {
  return (locale === 'ar' && text.ar) || text.en;
}
