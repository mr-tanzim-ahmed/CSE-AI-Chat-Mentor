import { useCallback, useState } from 'react';

export function useTextToSpeech() {
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState('');

  const stop = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const readText = useCallback((text, language = 'en') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setError('Text-to-speech is not supported in this browser.');
      return false;
    }

    const cleanText = (text || '').trim();
    if (!cleanText) {
      setError('There is no message to read aloud.');
      return false;
    }

    stop();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language === 'bn' ? 'bn-BD' : 'en-US';
    utterance.rate = 1;
    utterance.pitch = 1;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = (event) => {
      const reason = event?.error || 'speech synthesis failed';
      setError(`Voice reading error: ${reason}.`);
      setSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
    setError('');
    return true;
  }, [stop]);

  return { reading: speaking, error, readText, stop };
}
