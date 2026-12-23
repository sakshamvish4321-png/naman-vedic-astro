import { en, type Dictionary, type TranslationKeys } from './en';
import { hi } from './hi';
import { hinglish } from './hinglish';

export type Lang = 'en' | 'hi' | 'hinglish';

export const DICTIONARIES: Record<Lang, Dictionary> = { en, hi, hinglish };

export function translate(lang: Lang, key: TranslationKeys): string {
  return DICTIONARIES[lang]?.[key] ?? en[key] ?? key;
}

export function pickLocalized(lang: Lang, enVal: string, hiVal?: string): string {
  if (lang === 'hi' && hiVal && hiVal.trim()) return hiVal;
  return enVal;
}

export type { TranslationKeys, Dictionary };
