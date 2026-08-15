import { useEffect, useState } from 'react';

import { DEFAULT_LANGUAGE } from '../constants';
import { safeReadStorage, safeWriteStorage } from '../../../shared/utils/storage';
import { STORAGE_KEYS } from '../constants';

export function useChatLanguage() {
  const [language, setLanguage] = useState(() => {
    if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
    return safeReadStorage(window.localStorage, STORAGE_KEYS.language, DEFAULT_LANGUAGE);
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    safeWriteStorage(window.localStorage, STORAGE_KEYS.language, language);
  }, [language]);

  return { language, setLanguage };
}
