import { en } from './en';
import { ta } from './ta';
import { hi } from './hi';

export const DICTIONARIES = { en, ta, hi };

export function translate(language, key, fallback) {
  const lang = DICTIONARIES[language] ? language : 'en';
  const entry = DICTIONARIES[lang]?.[key];
  if (entry !== undefined) return entry;
  return en[key] ?? fallback ?? key;
}
