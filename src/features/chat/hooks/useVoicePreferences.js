import { useEffect, useState } from 'react';

import { STORAGE_KEYS } from '../constants';
import { safeReadStorage, safeWriteStorage } from '../../../shared/utils/storage';

export function useVoicePreferences() {
  const [voiceInputEnabled, setVoiceInputEnabled] = useState(() => {
    if (typeof window === 'undefined') return true;
    const stored = safeReadStorage(window.localStorage, STORAGE_KEYS.voiceEnabled, true);
    return stored !== false;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    safeWriteStorage(window.localStorage, STORAGE_KEYS.voiceEnabled, voiceInputEnabled);
  }, [voiceInputEnabled]);

  return { voiceInputEnabled, setVoiceInputEnabled };
}
