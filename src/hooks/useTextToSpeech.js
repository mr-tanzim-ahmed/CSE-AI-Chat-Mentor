import { useCallback, useEffect, useRef, useState } from 'react';

function toSpokenText(text) {
  return text
    .replace(/```[\s\S]*?```/g, ' Code example omitted. ')
    .replace(/!?(\[[^\]]*\])\([^)]*\)/g, '$1')
    .replace(/[*_~`>#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getBestVoice(language) {
  const languagePrefix = language === 'bn' ? 'bn' : 'en';
  const voices = window.speechSynthesis.getVoices();
  return voices.find((voice) => voice.lang.toLowerCase().startsWith(languagePrefix) && voice.localService)
    || voices.find((voice) => voice.lang.toLowerCase().startsWith(languagePrefix))
    || null;
}

export function useTextToSpeech() {
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState('');
  const utteranceRef = useRef(null);

  const stop = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    utteranceRef.current = null;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  useEffect(() => () => stop(), [stop]);

  const readText = useCallback((text, language = 'en') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setError('Text-to-speech is not supported in this browser.');
      return false;
    }

    const cleanText = toSpokenText(text || '');
    if (!cleanText) {
      setError('There is no message to read aloud.');
      return false;
    }

    stop();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language === 'bn' ? 'bn-BD' : 'en-US';
    utterance.voice = getBestVoice(language);
    utterance.rate = 1;
    utterance.pitch = 1;
    utteranceRef.current = utterance;

    utterance.onstart = () => {
      if (utteranceRef.current === utterance) setSpeaking(true);
    };
    utterance.onend = () => {
      if (utteranceRef.current === utterance) {
        utteranceRef.current = null;
        setSpeaking(false);
      }
    };
    utterance.onerror = (event) => {
      if (utteranceRef.current !== utterance) return;
      utteranceRef.current = null;
      setSpeaking(false);
      if (event?.error !== 'canceled' && event?.error !== 'interrupted') {
        setError(`Voice reading error: ${event?.error || 'speech synthesis failed'}.`);
      }
    };

    window.speechSynthesis.speak(utterance);
    setError('');
    return true;
  }, [stop]);

  return { reading: speaking, error, readText, stop };
}
