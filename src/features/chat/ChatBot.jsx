import { useCallback, useEffect, useRef, useState } from 'react';

import { ArrowRight, BrainCircuit, MessageSquareText, RotateCcw, ShieldCheck, Sparkles, Volume, Volume2, VolumeX } from 'lucide-react';

import { QUICK_PROMPTS, STORAGE_KEYS } from './constants';
import { useChatLanguage } from './hooks/useChatLanguage';
import { useChatSession } from './hooks/useChatSession';
import { useVoicePreferences } from './hooks/useVoicePreferences';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import { generateChatReply } from '../../services/geminiService';
import { detectLanguage, getLanguagePreference } from './utils/language';
import { safeReadStorage, safeWriteStorage } from '../../shared/utils/storage';
import { ChatComposer } from './components/ChatComposer';
import { ChatMessageList } from './components/ChatMessageList';

export default function ChatBot() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { language, setLanguage } = useChatLanguage();
  const { voiceInputEnabled, setVoiceInputEnabled } = useVoicePreferences();
  const { messages, chatCount, appendMessage, replaceSession, clearSession, createUserMessage, createAssistantMessage } = useChatSession();

  const textareaRef = useRef(null);
  const scrollRef = useRef(null);

  const handleTranscript = useCallback((transcript) => {
    setInput(transcript);
    setErrorMessage('');
  }, []);

  const { listening, error: speechError, start: startVoiceInput, stop: stopVoiceInput } = useSpeechRecognition({
    enabled: voiceInputEnabled,
    language: getLanguagePreference(language),
    onTranscript: handleTranscript,
  });

  const { reading, error: ttsError, readText, stop: stopReading } = useTextToSpeech();

  useEffect(() => {
    if (speechError) setErrorMessage(speechError);
  }, [speechError]);

  useEffect(() => {
    if (ttsError) setErrorMessage(ttsError);
  }, [ttsError]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    safeWriteStorage(window.localStorage, STORAGE_KEYS.session, messages);
  }, [messages]);

  useEffect(() => {
    const root = document.documentElement;
    const setAppHeight = () => {
      const nextHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      root.style.setProperty('--app-height', `${nextHeight}px`);
    };

    setAppHeight();
    window.visualViewport?.addEventListener('resize', setAppHeight);
    window.addEventListener('resize', setAppHeight);
    window.addEventListener('orientationchange', setAppHeight);

    return () => {
      window.visualViewport?.removeEventListener('resize', setAppHeight);
      window.removeEventListener('resize', setAppHeight);
      window.removeEventListener('orientationchange', setAppHeight);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleInputChange = (event) => {
    const nextValue = event.target.value;
    setInput(nextValue);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  };

  const handleMicPressStart = () => {
    if (loading) return;
    startVoiceInput();
  };

  const handleMicPressEnd = () => {
    if (listening) stopVoiceInput();
  };

  const handleReadLastAnswer = () => {
    const lastModelMessage = [...messages].reverse().find((message) => message.role === 'model' && !message.error);

    if (!lastModelMessage) {
      setErrorMessage('There is no answer to read yet. Ask a question first.');
      return;
    }

    if (!readText(lastModelMessage.text, getLanguagePreference(language))) {
      setErrorMessage('Voice reading is unavailable in this browser.');
    }
  };

  const sendMessage = useCallback(
    async (customText) => {
      const text = (customText ?? input).trim();
      if (!text || loading) return;

      const userMessage = createUserMessage(text);
      const nextHistory = [...messages, userMessage];

      appendMessage(userMessage);
      setInput('');
      setErrorMessage('');

      if (textareaRef.current) textareaRef.current.style.height = 'auto';
      setLoading(true);

      try {
        const replyText = await generateChatReply({
          history: nextHistory,
          language: getLanguagePreference(language),
          currentText: text,
        });

        appendMessage({
          id: `${Date.now()}-m`,
          role: 'model',
          text: replyText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Something went wrong while generating a response.';
        setErrorMessage(message);
        appendMessage({
          id: `${Date.now()}-e`,
          role: 'model',
          text: `⚠️ I hit an issue while answering. ${message}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          error: true,
        });
      } finally {
        setLoading(false);
      }
    },
    [appendMessage, createUserMessage, input, language, loading, messages]
  );

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const handleClearSession = useCallback(() => {
    if (typeof window === 'undefined' || !window.confirm('Clear all messages and reset the session?')) return;

    clearSession();
    setErrorMessage('');
  }, [clearSession]);

  return (
    <div className="aicb-app">
      <style>{css}</style>

      <div className="aicb-shell">
        <header className="aicb-header">
          <div className="aicb-brand">
            <div className="aicb-avatar">
              <BrainCircuit size={22} />
            </div>
            <div>
              <h1>CSE AI Mentor</h1>
              <p>AI-powered learning for coding, DSA, DBMS, OS, and projects</p>
            </div>
          </div>

          <div className="aicb-header-meta">
            <span className="aicb-status">
              <span className="status-dot" />
              Online
            </span>

            <button
              type="button"
              className={`aicb-header-btn ${voiceInputEnabled ? 'is-active' : ''}`}
              onClick={() => setVoiceInputEnabled((previous) => !previous)}
              title={voiceInputEnabled ? 'Disable voice input' : 'Enable voice input'}
              aria-label={voiceInputEnabled ? 'Disable voice' : 'Enable voice'}
            >
              {voiceInputEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            <select
              className="aicb-header-select"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              aria-label="Select language"
            >
              <option value="en">EN</option>
              <option value="bn">বাংলা</option>
            </select>

            <button
              type="button"
              className={`aicb-header-btn ${reading ? 'is-active' : ''}`}
              onClick={handleReadLastAnswer}
              title="Read the last AI answer"
              aria-label="Read the last answer"
            >
              <Volume size={16} />
            </button>

            <button
              type="button"
              className="aicb-header-btn clear-btn"
              onClick={handleClearSession}
              title="Clear chat history"
              aria-label="Clear session"
            >
              <RotateCcw size={16} />
            </button>

            <span className="aicb-count">{chatCount} chats</span>
          </div>
        </header>

        <div className="aicb-stats">
          <div className="aicb-stat-card">
            <MessageSquareText size={16} />
            <div>
              <span>Messages</span>
              <strong>{messages.length}</strong>
            </div>
          </div>
          <div className="aicb-stat-card accent">
            <Sparkles size={16} />
            <div>
              <span>Focus</span>
              <strong>CSE</strong>
            </div>
          </div>
          <div className="aicb-stat-card">
            <ShieldCheck size={16} />
            <div>
              <span>Safe</span>
              <strong>Helpful</strong>
            </div>
          </div>
        </div>

        <div className="aicb-quick-prompts">
          {QUICK_PROMPTS.map((prompt) => (
            <button key={prompt} type="button" className="quick-prompt" onClick={() => sendMessage(prompt)}>
              {prompt}
              <ArrowRight size={14} />
            </button>
          ))}
        </div>

        <ChatMessageList messages={messages} loading={loading} />

        {errorMessage && <div className="aicb-error-banner">{errorMessage}</div>}

        <ChatComposer
          input={input}
          loading={loading}
          listening={listening}
          onInputChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onSend={() => sendMessage()}
          onMicStart={handleMicPressStart}
          onMicEnd={handleMicPressEnd}
        />
      </div>
    </div>
  );
}

const css = `
:root {
  --app-height: 100dvh;
  --bg-1: #07111f;
  --bg-2: #101b2f;
  --text: #e2e8f0;
  --muted: #a5b4cf;
  --line: rgba(148, 163, 184, 0.22);
  --user: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%);
  --model: rgba(15, 23, 42, 0.92);
  --shadow: 0 24px 60px rgba(15, 23, 42, 0.42);
}

* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
html, body, #root {
  margin: 0;
  min-height: 100%;
  height: 100%;
  background: linear-gradient(135deg, var(--bg-1) 0%, var(--bg-2) 100%);
  font-family: 'Inter', 'Segoe UI', sans-serif;
}
body { color: var(--text); }
button, textarea { font: inherit; }

.aicb-app {
  height: var(--app-height);
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at top left, rgba(124, 58, 237, 0.28), transparent 30%),
    radial-gradient(circle at bottom right, rgba(34, 197, 94, 0.2), transparent 25%),
    linear-gradient(135deg, #07111f 0%, #0b1220 100%);
  padding: 18px;
}

.aicb-shell {
  width: min(100%, 960px);
  height: min(90vh, 860px);
  display: flex;
  flex-direction: column;
  background: rgba(9, 14, 24, 0.85);
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 28px;
  box-shadow: var(--shadow);
  overflow: hidden;
  backdrop-filter: blur(18px);
}

.aicb-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 22px 22px 14px;
  background: rgba(15, 23, 42, 0.8);
  border-bottom: 1px solid var(--line);
}

.aicb-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.aicb-avatar {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, rgba(124, 58, 237, 0.2), rgba(14, 165, 233, 0.2));
  border: 1px solid rgba(124, 58, 237, 0.3);
  color: #c4b5fd;
}

.aicb-brand h1 {
  margin: 0;
  font-size: clamp(1.1rem, 2vw, 1.5rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  color: #f8fafc;
}

.aicb-brand p {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 0.78rem;
}

.aicb-header-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.aicb-status, .aicb-count {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 999px;
  font-size: 0.78rem;
  background: rgba(148, 163, 184, 0.08);
  border: 1px solid rgba(148, 163, 184, 0.12);
  color: var(--text);
}

.status-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.7);
  animation: pulseDot 1.8s infinite;
  display: inline-block;
}

@keyframes pulseDot {
  0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.7); }
  70% { box-shadow: 0 0 0 10px rgba(52, 211, 153, 0); }
  100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
}

.aicb-header-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.12);
  background: rgba(148, 163, 184, 0.08);
  color: var(--text);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: all 0.16s ease;
  flex-shrink: 0;
}

.aicb-header-btn.is-active {
  background: rgba(59, 130, 246, 0.2);
  border-color: rgba(96, 165, 250, 0.35);
}

.aicb-header-select {
  appearance: none;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 10px;
  padding: 9px 36px 9px 12px;
  background:
    linear-gradient(135deg, rgba(148, 163, 184, 0.1), rgba(59, 130, 246, 0.12)),
    rgba(15, 23, 42, 0.9);
  color: var(--text);
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.08);
}

.aicb-header-select:focus {
  outline: none;
  border-color: rgba(96, 165, 250, 0.6);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.18);
}

.aicb-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  padding: 18px 22px 0;
}

.aicb-stat-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 18px;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.12);
}

.aicb-stat-card.accent {
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.18), rgba(59, 130, 246, 0.12));
}

.aicb-stat-card span {
  display: block;
  color: var(--muted);
  font-size: 0.72rem;
}

.aicb-stat-card strong {
  display: block;
  margin-top: 2px;
  font-size: 1rem;
}

.aicb-quick-prompts {
  display: flex;
  gap: 10px;
  padding: 18px 22px 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.aicb-quick-prompts::-webkit-scrollbar {
  display: none;
}

.quick-prompt {
  border: 1px solid rgba(148, 163, 184, 0.12);
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.86), rgba(30, 41, 59, 0.9));
  color: var(--text);
  border-radius: 999px;
  padding: 9px 12px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.quick-prompt:hover {
  transform: translateY(-1px);
  border-color: rgba(96, 165, 250, 0.4);
  box-shadow: 0 10px 20px rgba(59, 130, 246, 0.14);
}

.aicb-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 18px 22px 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.aicb-row {
  display: flex;
}

.aicb-row.is-user {
  justify-content: flex-end;
}

.aicb-bubble {
  max-width: min(78%, 680px);
  padding: 14px 16px 10px;
  border-radius: 18px;
  border: 1px solid rgba(148, 163, 184, 0.12);
  position: relative;
  overflow: hidden;
  animation: slideInUp 0.28s ease;
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.aicb-bubble.user {
  background: var(--user);
  color: white;
  border-bottom-right-radius: 6px;
}

.aicb-bubble.model {
  background: var(--model);
  color: var(--text);
  border-bottom-left-radius: 6px;
}

.aicb-bubble.error {
  border-color: rgba(239, 68, 68, 0.4);
  background: rgba(127, 29, 29, 0.45);
}

.aicb-bubble.typing {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 60px;
  height: 46px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.7);
  display: inline-block;
  animation: bounce 1s infinite ease-in-out;
}

.dot:nth-child(2) { animation-delay: 0.15s; }
.dot:nth-child(3) { animation-delay: 0.3s; }

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0.7); opacity: 0.4; }
  40% { transform: scale(1); opacity: 1; }
}

.aicb-markdown {
  color: var(--text);
  line-height: 1.7;
}

.aicb-markdown h1, .aicb-markdown h2, .aicb-markdown h3 {
  margin: 0.5rem 0 0.8rem;
  letter-spacing: -0.02em;
}

.aicb-markdown p, .aicb-markdown ul, .aicb-markdown ol {
  margin: 0.6rem 0;
}

.aicb-markdown strong {
  color: #f8fafc;
}

.aicb-markdown blockquote {
  margin: 0.8rem 0;
  padding-left: 12px;
  border-left: 3px solid rgba(96, 165, 250, 0.8);
  color: #cbd5e1;
}

.aicb-markdown code {
  background: rgba(148, 163, 184, 0.12);
  border-radius: 6px;
  padding: 0.12rem 0.38rem;
}

.aicb-markdown pre {
  overflow-x: auto;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 14px;
  padding: 12px;
}

.aicb-text, .aicb-time {
  display: block;
}

.aicb-time {
  margin-top: 8px;
  font-size: 0.7rem;
  opacity: 0.7;
}

.aicb-error-banner {
  margin: 0 22px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(239, 68, 68, 0.09);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #fecaca;
  font-size: 0.85rem;
}

.aicb-inputbar {
  display: flex;
  gap: 12px;
  align-items: flex-end;
  padding: 18px 22px 22px;
  border-top: 1px solid var(--line);
  background: rgba(15, 23, 42, 0.8);
}

.aicb-input-wrap {
  flex: 1;
}

.aicb-input {
  width: 100%;
  resize: none;
  max-height: 120px;
  min-height: 52px;
  padding: 14px 16px;
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.12);
  background: rgba(15, 23, 42, 0.95);
  color: var(--text);
  outline: none;
}

.aicb-input:focus {
  border-color: rgba(96, 165, 250, 0.5);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.14);
}

.aicb-mic, .aicb-send {
  width: 50px;
  height: 50px;
  border-radius: 14px;
  border: 1px solid rgba(148, 163, 184, 0.12);
  background: rgba(148, 163, 184, 0.08);
  color: var(--text);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.aicb-mic.active {
  background: rgba(239, 68, 68, 0.2);
  border-color: rgba(239, 68, 68, 0.3);
}

.aicb-send {
  background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%);
  border: none;
}

.aicb-send:disabled, .aicb-mic:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .aicb-shell {
    height: 100%;
    width: 100%;
    border-radius: 0;
  }

  .aicb-header {
    padding: 16px 16px 12px;
    align-items: flex-start;
    flex-direction: column;
  }

  .aicb-stats {
    grid-template-columns: 1fr;
    padding: 14px 16px 0;
  }

  .aicb-quick-prompts,
  .aicb-scroll,
  .aicb-error-banner,
  .aicb-inputbar {
    padding-left: 16px;
    padding-right: 16px;
  }

  .aicb-bubble {
    max-width: 88%;
  }
}
`;
