import { useCallback, useMemo, useState } from 'react';

import { STORAGE_KEYS } from '../constants';
import { safeReadStorage, safeWriteStorage } from '../../../shared/utils/storage';

const welcomeMessage = {
  id: 'welcome',
  role: 'model',
  text: "Hi 👋 I’m your CSE mentor. Ask me about coding, DSA, DBMS, OS, or CSE Project ideas.",
  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
};

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function getSavedSession() {
  if (typeof window === 'undefined') return [welcomeMessage];

  const saved = safeReadStorage(window.localStorage, STORAGE_KEYS.session, [welcomeMessage]);
  if (!Array.isArray(saved)) return [welcomeMessage];

  const validMessages = saved.filter((message) => (
    message &&
    (message.role === 'user' || message.role === 'model') &&
    typeof message.text === 'string' &&
    message.text.trim().length > 0
  ));

  return validMessages.length > 0 ? validMessages : [welcomeMessage];
}

export function useChatSession() {
  const [messages, setMessages] = useState(() => getSavedSession());

  const chatCount = useMemo(
    () => messages.filter((message) => message.role === 'user').length,
    [messages]
  );

  const appendMessage = useCallback((message) => {
    setMessages((previous) => [...previous, message]);
  }, []);

  const replaceSession = useCallback((nextMessages) => {
    setMessages(nextMessages);
  }, []);

  const clearSession = useCallback(() => {
    if (typeof window === 'undefined') return;

    setMessages([welcomeMessage]);
    safeWriteStorage(window.localStorage, STORAGE_KEYS.session, [welcomeMessage]);
    window.localStorage.removeItem(STORAGE_KEYS.session);
  }, []);

  const createUserMessage = useCallback((text) => ({
    id: `${Date.now()}-u`,
    role: 'user',
    text,
    time: formatTime(new Date()),
  }), []);

  const createAssistantMessage = useCallback((text, error = false) => ({
    id: `${Date.now()}-${error ? 'e' : 'm'}`,
    role: 'model',
    text,
    time: formatTime(new Date()),
    error,
  }), []);

  return {
    messages,
    chatCount,
    appendMessage,
    replaceSession,
    clearSession,
    createUserMessage,
    createAssistantMessage,
  };
}
