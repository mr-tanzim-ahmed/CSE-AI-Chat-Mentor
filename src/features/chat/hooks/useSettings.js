/**
 * Settings Management Hook
 * 
 * Manages application settings including:
 * - API provider and model selection
 * - API keys for multiple providers
 * - Theme (light/dark mode)
 * - Language preference
 * - Custom model configuration
 * 
 * All settings are persisted to localStorage as JSON
 * 
 * @module useSettings
 */

import { useState, useEffect, useCallback } from 'react';

const SETTINGS_KEY = 'cse_mentor_settings';

// Default settings structure
const DEFAULT_SETTINGS = {
  theme: 'light', // light or dark
  language: 'en', // en or bn
  provider: 'gemini', // gemini, claude, chatgpt, custom
  model: 'gemini-2.0-flash',
  voiceInputEnabled: true,
  voiceOutputEnabled: false,
  apiKeys: {
    gemini: '',
    claude: '',
    chatgpt: ''
  },
  customModel: {
    enabled: false,
    name: '',
    endpoint: '',
    apiKey: '',
    headers: {},
    model: ''
  }
};

/**
 * Load settings from localStorage
 */
function loadSettings() {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      return {
        ...DEFAULT_SETTINGS,
        ...JSON.parse(stored)
      };
    }
  } catch (error) {
    console.error('Error loading settings:', error);
  }
  return { ...DEFAULT_SETTINGS };
}

/**
 * Save settings to localStorage
 */
function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Error saving settings:', error);
    return false;
  }
}

/**
 * Main settings hook
 */
export function useSettings() {
  const [settings, setSettings] = useState(() => loadSettings());
  const [isSaving, setIsSaving] = useState(false);

  // Update single setting
  const updateSetting = useCallback((key, value) => {
    setSettings(prev => {
      const updated = { ...prev, [key]: value };
      setIsSaving(true);
      saveSettings(updated);
      setIsSaving(false);
      return updated;
    });
  }, []);

  // Update nested setting (e.g., apiKeys.gemini)
  const updateNestedSetting = useCallback((path, value) => {
    setSettings(prev => {
      const updated = { ...prev };
      const keys = path.split('.');
      let obj = updated;
      
      for (let i = 0; i < keys.length - 1; i++) {
        obj = obj[keys[i]] = { ...obj[keys[i]] };
      }
      
      obj[keys[keys.length - 1]] = value;
      
      setIsSaving(true);
      saveSettings(updated);
      setIsSaving(false);
      return updated;
    });
  }, []);

  // Set API key for provider
  const setApiKey = useCallback((provider, apiKey) => {
    updateNestedSetting(`apiKeys.${provider}`, apiKey);
  }, [updateNestedSetting]);

  // Set custom model configuration
  const setCustomModel = useCallback((config) => {
    updateNestedSetting('customModel', {
      ...settings.customModel,
      ...config
    });
  }, [settings.customModel, updateNestedSetting]);

  // Set theme
  const setTheme = useCallback((theme) => {
    updateSetting('theme', theme);
    
    // Apply theme to document
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.documentElement.classList.add('dark-mode');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      document.documentElement.classList.remove('dark-mode');
    }
  }, [updateSetting]);

  // Set language
  const setLanguage = useCallback((language) => {
    updateSetting('language', language);
  }, [updateSetting]);

  // Set provider and model
  const setProvider = useCallback((provider, model) => {
    setSettings(prev => {
      const updated = {
        ...prev,
        provider,
        model: model || prev.model
      };
      saveSettings(updated);
      return updated;
    });
  }, []);

  // Reset settings to defaults
  const resetSettings = useCallback(() => {
    if (window.confirm('Are you sure you want to reset all settings to default?')) {
      setSettings({ ...DEFAULT_SETTINGS });
      saveSettings({ ...DEFAULT_SETTINGS });
      setTheme('light');
      return true;
    }
    return false;
  }, [setTheme]);

  // Export settings as JSON
  const exportSettings = useCallback(() => {
    return {
      exportDate: new Date().toISOString(),
      version: '1.0',
      settings: {
        ...settings,
        // Don't export actual API keys for security, just export structure
        apiKeys: {
          gemini: settings.apiKeys?.gemini ? '***' : '',
          claude: settings.apiKeys?.claude ? '***' : '',
          chatgpt: settings.apiKeys?.chatgpt ? '***' : ''
        }
      }
    };
  }, [settings]);

  // Import settings from JSON
  const importSettings = useCallback((jsonData) => {
    try {
      const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
      const importedSettings = data.settings || data;
      
      // Don't overwrite API keys from import (they're masked anyway)
      const toUpdate = {
        ...DEFAULT_SETTINGS,
        ...importedSettings
      };
      delete toUpdate.apiKeys; // Never import API keys
      
      setSettings(toUpdate);
      saveSettings(toUpdate);
      return { success: true, message: 'Settings imported successfully' };
    } catch (error) {
      console.error('Error importing settings:', error);
      return { success: false, message: error.message };
    }
  }, []);

  // Apply theme on component mount
  useEffect(() => {
    setTheme(settings.theme);
  }, []);

  return {
    settings,
    updateSetting,
    updateNestedSetting,
    setApiKey,
    setCustomModel,
    setTheme,
    setLanguage,
    setProvider,
    resetSettings,
    exportSettings,
    importSettings,
    isSaving
  };
}

/**
 * Hook to get current API configuration
 */
export function useCurrentApiConfig() {
  const { settings } = useSettings();
  
  return {
    provider: settings.provider,
    model: settings.model,
    apiKey: settings.apiKeys?.[settings.provider],
    isConfigured: !!settings.apiKeys?.[settings.provider]
  };
}

/**
 * Hook to get provider-specific models
 */
export function useProviderModels(provider) {
  // Provider models are defined in aiService
  const PROVIDER_MODELS = {
    gemini: [
      { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash (Fast)', tier: 'free' },
      { id: 'gemini-pro', name: 'Gemini Pro', tier: 'free' },
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro (Advanced)', tier: 'pro' }
    ],
    claude: [
      { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku (Fast)', tier: 'free' },
      { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet', tier: 'pro' },
      { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus (Advanced)', tier: 'pro' }
    ],
    chatgpt: [
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo (Fast)', tier: 'free' },
      { id: 'gpt-4', name: 'GPT-4 (Advanced)', tier: 'pro' },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo (Latest)', tier: 'pro' }
    ],
    custom: []
  };
  
  return PROVIDER_MODELS[provider] || [];
}

export default useSettings;
