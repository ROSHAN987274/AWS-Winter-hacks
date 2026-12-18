import { useCallback } from 'react';
import { useAuth } from './useAuth';
import { translate } from '../utils/i18n';

export function useTranslation() {
  const { language, setLanguage } = useAuth();

  const t = useCallback(
    (key, fallback) => translate(language, key, fallback),
    [language]
  );

  return { t, language, setLanguage };
}
