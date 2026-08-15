import { describe, expect, it } from 'vitest';
import { detectLanguage, getSystemPromptForText, safeReadStorage, safeWriteStorage } from './chatConfig';

describe('chatConfig', () => {
  it('detects Bangla script correctly', () => {
    expect(detectLanguage('বাংলায় ডেটা স্ট্রাকচার ব্যাখ্যা করো')).toBe('bn');
    expect(detectLanguage('Explain recursion')).toBe('en');
  });

  it('keeps the selected language even when input text is in another language', () => {
    const prompt = getSystemPromptForText('Explain recursion', 'bn');
    expect(prompt).toContain('Bangla');
    expect(prompt).toContain('বাংলা');
  });

  it('uses Bangla instructions when Bangla is selected', () => {
    const prompt = getSystemPromptForText('বাংলায় ব্যাখ্যা করো', 'bn');
    expect(prompt).toContain('Bangla');
    expect(prompt).toContain('বাংলা');
  });

  it('handles storage failures without throwing', () => {
    const storage = {
      getItem: () => {
        throw new Error('Quota exceeded');
      },
      setItem: () => {
        throw new Error('Blocked');
      },
    };

    expect(() => safeReadStorage(storage, 'key')).not.toThrow();
    expect(() => safeWriteStorage(storage, 'key', 'value')).not.toThrow();
  });
});
