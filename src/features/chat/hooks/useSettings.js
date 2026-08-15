import { useCallback, useEffect, useRef, useState } from 'react';

const SETTINGS_KEY = 'cse_mentor_settings';
const SETTINGS_EVENT = 'cse-mentor-settings-changed';
const DEFAULT_SETTINGS = {
  theme: 'light', language: 'en', provider: 'gemini', model: 'gemini-2.0-flash',
  voiceInputEnabled: true, voiceOutputEnabled: false,
  apiKeys: { gemini: '', claude: '', chatgpt: '' },
  customModel: { enabled: false, name: '', endpoint: '', apiKey: '', headers: {}, model: '', instructions: '' },
};
const DEFAULT_MODELS = { gemini: 'gemini-2.0-flash', claude: 'claude-3-haiku-20240307', chatgpt: 'gpt-3.5-turbo', custom: '' };

function normalizeSettings(value) {
  return {
    ...DEFAULT_SETTINGS,
    ...(value && typeof value === 'object' ? value : {}),
    apiKeys: { ...DEFAULT_SETTINGS.apiKeys, ...(value?.apiKeys || {}) },
    customModel: { ...DEFAULT_SETTINGS.customModel, ...(value?.customModel || {}) },
  };
}

function loadSettings() {
  if (typeof window === 'undefined') return normalizeSettings();
  try {
    const stored = window.localStorage.getItem(SETTINGS_KEY);
    return normalizeSettings(stored ? JSON.parse(stored) : null);
  } catch (error) {
    console.error('Error loading settings:', error);
    return normalizeSettings();
  }
}

function persistSettings(settings) {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT, { detail: settings }));
    return true;
  } catch (error) {
    console.error('Error saving settings:', error);
    return false;
  }
}

function applyTheme(theme) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
  document.documentElement.classList.toggle('dark-mode', theme === 'dark');
}

export function useSettings() {
  const [settings, setSettings] = useState(loadSettings);
  const settingsRef = useRef(settings);

  useEffect(() => { applyTheme(settings.theme); }, [settings.theme]);
  useEffect(() => {
    const updateFromStorage = (event) => {
      if (event.type === 'storage' && event.key !== SETTINGS_KEY) return;
      try {
        const nextSettings = normalizeSettings(event.type === 'storage' ? JSON.parse(event.newValue || 'null') : event.detail);
        settingsRef.current = nextSettings;
        setSettings(nextSettings);
      } catch {
        // Ignore malformed settings stored by another tab.
      }
    };
    window.addEventListener('storage', updateFromStorage);
    window.addEventListener(SETTINGS_EVENT, updateFromStorage);
    return () => {
      window.removeEventListener('storage', updateFromStorage);
      window.removeEventListener(SETTINGS_EVENT, updateFromStorage);
    };
  }, []);

  const commit = useCallback((updater) => {
    const updated = normalizeSettings(updater(settingsRef.current));
    settingsRef.current = updated;
    setSettings(updated);
    persistSettings(updated);
  }, []);
  const updateSetting = useCallback((key, value) => commit((previous) => ({ ...previous, [key]: value })), [commit]);
  const updateNestedSetting = useCallback((path, value) => {
    const keys = path.split('.');
    commit((previous) => {
      const updated = { ...previous };
      let target = updated;
      let source = previous;
      for (let index = 0; index < keys.length - 1; index += 1) {
        target[keys[index]] = { ...(source[keys[index]] || {}) };
        target = target[keys[index]];
        source = source[keys[index]] || {};
      }
      target[keys.at(-1)] = value;
      return updated;
    });
  }, [commit]);
  const setApiKey = useCallback((provider, apiKey) => updateNestedSetting(`apiKeys.${provider}`, apiKey), [updateNestedSetting]);
  const setCustomModel = useCallback((config) => commit((previous) => ({ ...previous, customModel: { ...previous.customModel, ...config } })), [commit]);
  const setTheme = useCallback((theme) => updateSetting('theme', theme), [updateSetting]);
  const setLanguage = useCallback((language) => updateSetting('language', language), [updateSetting]);
  const setProvider = useCallback((provider, model) => commit((previous) => ({ ...previous, provider, model: model ?? DEFAULT_MODELS[provider] ?? previous.model })), [commit]);
  const resetSettings = useCallback(() => {
    if (typeof window === 'undefined' || !window.confirm('Are you sure you want to reset all settings to default?')) return false;
    commit(() => normalizeSettings());
    return true;
  }, [commit]);
  const exportSettings = useCallback(() => ({
    exportDate: new Date().toISOString(), version: '1.0', settings: {
      ...settings,
      apiKeys: Object.fromEntries(Object.entries(settings.apiKeys).map(([provider, key]) => [provider, key ? '***' : ''])),
      customModel: { ...settings.customModel, apiKey: settings.customModel.apiKey ? '***' : '' },
    },
  }), [settings]);
  const importSettings = useCallback((jsonData) => {
    try {
      const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
      const imported = data?.settings || data;
      if (!imported || typeof imported !== 'object') throw new Error('Invalid settings file');
      commit((previous) => normalizeSettings({ ...imported, apiKeys: previous.apiKeys, customModel: { ...imported.customModel, apiKey: previous.customModel.apiKey } }));
      return { success: true, message: 'Settings imported successfully' };
    } catch (error) {
      return { success: false, message: error instanceof Error ? error.message : 'Unable to import settings' };
    }
  }, [commit]);
  return { settings, updateSetting, updateNestedSetting, setApiKey, setCustomModel, setTheme, setLanguage, setProvider, resetSettings, exportSettings, importSettings, isSaving: false };
}

export function useCurrentApiConfig() {
  const { settings } = useSettings();
  const apiKey = settings.provider === 'custom' ? settings.customModel.apiKey : settings.apiKeys[settings.provider];
  return { provider: settings.provider, model: settings.model, apiKey, isConfigured: Boolean(apiKey) };
}

export function useProviderModels(provider) {
  const models = {
    gemini: [{ id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash (Fast)', tier: 'free' }, { id: 'gemini-pro', name: 'Gemini Pro', tier: 'free' }, { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro (Advanced)', tier: 'pro' }],
    claude: [{ id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku (Fast)', tier: 'free' }, { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet', tier: 'pro' }, { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus (Advanced)', tier: 'pro' }],
    chatgpt: [{ id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo (Fast)', tier: 'free' }, { id: 'gpt-4', name: 'GPT-4 (Advanced)', tier: 'pro' }, { id: 'gpt-4-turbo', name: 'GPT-4 Turbo (Latest)', tier: 'pro' }],
  };
  return models[provider] || [];
}

export default useSettings;
