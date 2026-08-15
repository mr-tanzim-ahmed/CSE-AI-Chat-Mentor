import { useCallback, useEffect, useRef, useState } from 'react';

function getSpeechRecognitionConstructor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function useSpeechRecognition({ enabled, language, onTranscript }) {
  const recognitionRef = useRef(null);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState(() => (
    getSpeechRecognitionConstructor() ? '' : 'Voice input is not supported in this browser. Please type your message.'
  ));

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const SpeechRecognition = getSpeechRecognitionConstructor();
    if (!SpeechRecognition) {
      return undefined;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'bn' ? 'bn-BD' : 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let transcript = '';
      for (let index = 0; index < event.results.length; index += 1) {
        transcript += event.results[index][0].transcript;
      }

      const cleanTranscript = transcript.trim();
      if (cleanTranscript && typeof onTranscript === 'function') {
        onTranscript(cleanTranscript);
      }
    };

    recognition.onerror = (event) => {
      const reason = event?.error || 'voice recognition failed';
      setError(`Microphone issue: ${reason}. Please type manually.`);
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognitionRef.current = null;
      try {
        recognition.stop();
      } catch {
        // ignore cleanup errors
      }
    };
  }, [language, onTranscript]);

  const start = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      setError('Voice input is not supported in this browser. Please type your message.');
      return false;
    }

    if (!enabled) {
      setError('Voice input is disabled. Enable it in the header settings.');
      return false;
    }

    if (listening) {
      return false;
    }

    try {
      recognition.lang = language === 'bn' ? 'bn-BD' : 'en-US';
      recognition.start();
      setListening(true);
      setError('');
      return true;
    } catch {
      setError('Microphone is still busy. Please try again.');
      setListening(false);
      return false;
    }
  }, [enabled, language, listening]);

  const stop = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      return;
    }

    try {
      recognition.stop();
    } catch {
      // ignore repeated stop calls
    }

    setListening(false);
  }, []);

  return { listening, error, setError, start, stop };
}
