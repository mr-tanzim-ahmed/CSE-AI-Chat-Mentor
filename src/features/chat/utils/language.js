export function detectLanguage(text = '') {
  return /[\u0980-\u09FF]/.test(text) ? 'bn' : 'en';
}

export function getLanguagePreference(language) {
  return language === 'bn' ? 'bn' : 'en';
}
