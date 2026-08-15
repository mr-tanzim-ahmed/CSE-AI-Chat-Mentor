import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowRight,
  BrainCircuit,
  MessageSquareText,
  Mic,
  Send,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Volume,
  Volume2,
  VolumeX,
} from 'lucide-react';

import { QUICK_PROMPTS, detectLanguage, safeReadStorage, safeWriteStorage } from './lib/chatConfig';
import { generateChatReply } from './services/geminiService';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useTextToSpeech } from './hooks/useTextToSpeech';

const welcomeMessage = {
  id: 'welcome',
  role: 'model',
  text: "Hi 👋 I’m your CSE mentor. Ask me about coding, DSA, DBMS, OS, or final-year project ideas.",
  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
};

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getSavedSession() {
  if (typeof window === 'undefined') return [welcomeMessage];
  const saved = safeReadStorage(window.localStorage, 'aichat_session', [welcomeMessage]);
  return Array.isArray(saved) && saved.length > 0 ? saved : [welcomeMessage];
}

export default function AIChatBot() {
  const [messages, setMessages] = useState(() => getSavedSession());
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [language, setLanguage] = useState(() => {
    if (typeof window === 'undefined') return 'en';
    return safeReadStorage(window.localStorage, 'aichat_language', 'en');
  });
  const [voiceInputEnabled, setVoiceInputEnabled] = useState(() => {
    if (typeof window === 'undefined') return true;
    const stored = safeReadStorage(window.localStorage, 'aichat_voice_enabled', true);
    return stored !== false;
  });

  const scrollRef = useRef(null);
  const textareaRef = useRef(null);
  const chatCount = messages.filter((message) => message.role === 'user').length;

  const handleTranscript = useCallback((transcript) => {
    setInput(transcript);
    setErrorMessage('');
  }, []);

  const { listening, error: speechError, start: startVoiceInput, stop: stopVoiceInput } = useSpeechRecognition({
    enabled: voiceInputEnabled,
    language,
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
    safeWriteStorage(window.localStorage, 'aichat_session', messages);
  }, [messages]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    safeWriteStorage(window.localStorage, 'aichat_voice_enabled', voiceInputEnabled);
  }, [voiceInputEnabled]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    safeWriteStorage(window.localStorage, 'aichat_language', language);
  }, [language]);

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

    if (!readText(lastModelMessage.text, language)) {
      setErrorMessage('Voice reading is unavailable in this browser.');
    }
  };

  const sendMessage = useCallback(
    async (customText) => {
      const text = (customText ?? input).trim();
      if (!text || loading) return;

      const userMessage = {
        id: `${Date.now()}-u`,
        role: 'user',
        text,
        time: formatTime(new Date()),
      };

      const nextHistory = [...messages, userMessage];
      setMessages(nextHistory);
      setInput('');
      setLanguage(detectLanguage(text));
      setErrorMessage('');

      if (textareaRef.current) textareaRef.current.style.height = 'auto';
      setLoading(true);

      try {
        const replyText = await generateChatReply({
          history: nextHistory,
          language,
          currentText: text,
        });

        setMessages((previousMessages) => [
          ...previousMessages,
          { id: `${Date.now()}-m`, role: 'model', text: replyText, time: formatTime(new Date()) },
        ]);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Something went wrong while generating a response.';
        setErrorMessage(message);
        setMessages((previousMessages) => [
          ...previousMessages,
          {
            id: `${Date.now()}-e`,
            role: 'model',
            text: `⚠️ I hit an issue while answering. ${message}`,
            time: formatTime(new Date()),
            error: true,
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [input, language, loading, messages]
  );

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const clearSession = useCallback(() => {
    if (typeof window === 'undefined' || !window.confirm('Clear all messages and reset the session?')) return;

    setMessages([welcomeMessage]);
    setErrorMessage('');
    safeWriteStorage(window.localStorage, 'aichat_session', [welcomeMessage]);
    window.localStorage.removeItem('aichat_session');
  }, []);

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
              <h1>CSE Mentor AI</h1>
              <p>Academic guidance for coding, systems, and software engineering</p>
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
              onClick={clearSession}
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

        <div className="aicb-scroll" ref={scrollRef}>
          {messages.map((message) => (
            <div key={message.id} className={`aicb-row ${message.role === 'user' ? 'is-user' : 'is-model'}`}>
              <div className={`aicb-bubble ${message.role === 'user' ? 'user' : 'model'} ${message.error ? 'error' : ''}`}>
                {message.role === 'model' ? (
                  <div className="aicb-markdown">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.text}</ReactMarkdown>
                  </div>
                ) : (
                  <span className="aicb-text">{message.text}</span>
                )}
                <span className="aicb-time">{message.time}</span>
              </div>
            </div>
          ))}

          {loading && (
            <div className="aicb-row is-model">
              <div className="aicb-bubble model typing">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
              </div>
            </div>
          )}
        </div>

        {errorMessage && <div className="aicb-error-banner">{errorMessage}</div>}

        <div className="aicb-inputbar">
          <div className="aicb-input-wrap">
            <textarea
              ref={textareaRef}
              className="aicb-input"
              rows={1}
              value={input}
              placeholder="Ask in English or বাংলা..."
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              disabled={loading}
            />
          </div>

          <button
            type="button"
            className={`aicb-mic ${listening ? 'active' : ''}`}
            onPointerDown={handleMicPressStart}
            onPointerUp={handleMicPressEnd}
            onPointerLeave={handleMicPressEnd}
            onPointerCancel={handleMicPressEnd}
            onTouchStart={handleMicPressStart}
            onTouchEnd={handleMicPressEnd}
            aria-label="Hold to speak"
            title="Hold to speak"
            disabled={loading}
          >
            <Mic size={18} strokeWidth={2.2} />
          </button>

          <button
            type="button"
            className="aicb-send"
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            aria-label="Send message"
          >
            <Send size={18} strokeWidth={2.4} />
          </button>
        </div>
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

.aicb-header-btn:hover {
  background: rgba(124, 58, 237, 0.12);
  border-color: rgba(124, 58, 237, 0.22);
  color: #ddd6fe;
}

.aicb-header-btn.is-active {
  background: rgba(34, 197, 94, 0.12);
  border-color: rgba(34, 197, 94, 0.32);
  color: #bbf7d0;
}

.aicb-header-btn.clear-btn:hover {
  background: rgba(239, 68, 68, 0.12);
  border-color: rgba(239, 68, 68, 0.22);
  color: #fecaca;
}

.aicb-header-select {
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.12);
  background: rgba(148, 163, 184, 0.08);
  color: var(--text);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
  flex-shrink: 0;
}

.aicb-header-select:hover,
.aicb-header-select:focus {
  background: rgba(124, 58, 237, 0.12);
  border-color: rgba(124, 58, 237, 0.22);
  color: #ddd6fe;
  outline: none;
}

.aicb-header-select option {
  background: var(--bg-1);
  color: var(--text);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 0 5px rgba(34, 197, 94, 0.18);
}

.aicb-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  padding: 16px 22px;
  background: rgba(15, 23, 42, 0.3);
  border-bottom: 1px solid var(--line);
}

.aicb-stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 18px;
  background: rgba(148, 163, 184, 0.06);
  border: 1px solid rgba(148, 163, 184, 0.1);
  color: var(--muted);
}

.aicb-stat-card.accent {
  background: linear-gradient(135deg, rgba(124,58,237,0.14), rgba(14,165,233,0.12));
}

.aicb-stat-card svg { color: #c4b5fd; }
.aicb-stat-card > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.aicb-stat-card span { font-size: 0.72rem; color: var(--muted); }
.aicb-stat-card strong { font-size: 1rem; color: var(--text); }

.aicb-quick-prompts {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 14px 22px 0;
}

.quick-prompt {
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.8);
  color: var(--text);
  padding: 8px 12px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: transform 0.16s ease, border-color 0.16s ease, background 0.16s ease;
}

.quick-prompt:hover {
  transform: translateY(-1px);
  border-color: rgba(124, 58, 237, 0.7);
  background: rgba(124, 58, 237, 0.1);
}

.aicb-scroll {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 18px 22px 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: linear-gradient(180deg, rgba(7, 17, 31, 0.72), rgba(15, 23, 42, 0.9));
}

.aicb-row { display: flex; width: 100%; }
.aicb-row.is-user { justify-content: flex-end; }
.aicb-row.is-model { justify-content: flex-start; }

.aicb-bubble {
  position: relative;
  max-width: min(78%, 620px);
  padding: 12px 14px 18px;
  border-radius: 18px;
  font-size: 0.96rem;
  line-height: 1.6;
  white-space: normal;
  word-break: break-word;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.15);
  animation: aicb-in 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.aicb-bubble.user {
  background: var(--user);
  color: white;
  border-bottom-right-radius: 6px;
}

.aicb-bubble.model {
  background: var(--model);
  color: var(--text);
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-bottom-left-radius: 6px;
}

.aicb-bubble.error {
  background: rgba(127, 29, 29, 0.88);
  border-color: rgba(254, 202, 202, 0.1);
  color: #fee2e2;
}

.aicb-text { display: block; }
.aicb-markdown { display: block; color: inherit; }
.aicb-markdown > *:first-child { margin-top: 0; }
.aicb-markdown > *:last-child { margin-bottom: 0; }
.aicb-markdown h1,
.aicb-markdown h2,
.aicb-markdown h3,
.aicb-markdown h4 {
  margin: 0.7em 0 0.5em;
  color: #f8fafc;
  letter-spacing: -0.02em;
}
.aicb-markdown p,
.aicb-markdown li,
.aicb-markdown blockquote { color: #dfe8f6; }
.aicb-markdown ul,
.aicb-markdown ol {
  margin: 0.65em 0 0.65em 1.2em;
  padding-left: 0.25em;
}
.aicb-markdown li + li { margin-top: 0.35em; }
.aicb-markdown code {
  background: rgba(148, 163, 184, 0.12);
  color: #fef3c7;
  border-radius: 7px;
  padding: 0.12em 0.42em;
  font-size: 0.88em;
}
.aicb-markdown pre {
  background: rgba(15, 23, 42, 0.95);
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 12px;
  padding: 0.9em 1em;
  overflow-x: auto;
  margin: 0.9em 0;
}
.aicb-markdown pre code { background: transparent; padding: 0; font-size: 0.84em; }
.aicb-markdown blockquote {
  margin: 0.9em 0;
  padding: 0.5em 0.9em;
  border-left: 3px solid #8b5cf6;
  background: rgba(124, 58, 237, 0.08);
  border-radius: 0 10px 10px 0;
}
.aicb-markdown strong { color: #ffffff; }
.aicb-markdown em { color: #c4b5fd; }
.aicb-markdown a { color: #7dd3fc; text-decoration: none; opacity: 0.8; }

.aicb-time {
  display: block;
  font-size: 0.72rem;
  margin-top: 6px;
  opacity: 0.7;
}
.aicb-bubble.user .aicb-time { color: rgba(255,255,255,0.8); }
.aicb-bubble.model .aicb-time { color: rgba(148,163,184,0.9); }

.aicb-bubble.typing {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 12px 16px;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #94a3b8;
  animation: aicb-bounce 1.2s infinite ease-in-out;
}
.dot:nth-child(2) { animation-delay: 0.15s; }
.dot:nth-child(3) { animation-delay: 0.3s; }

@keyframes aicb-bounce {
  0%, 60%, 100% { opacity: 0.4; transform: translateY(0); }
  30% { opacity: 1; transform: translateY(-4px); }
}

@keyframes aicb-in {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.aicb-error-banner {
  margin: 0 22px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(127, 29, 29, 0.2);
  border: 1px solid rgba(254, 202, 202, 0.18);
  color: #fecaca;
  font-size: 0.84rem;
}

.aicb-inputbar {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  padding: 14px 22px calc(14px + env(safe-area-inset-bottom));
  background: rgba(15, 23, 42, 0.85);
  border-top: 1px solid var(--line);
}

.aicb-input-wrap { flex: 1; display: flex; }
.aicb-input {
  flex: 1;
  resize: none;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.9);
  border-radius: 18px;
  padding: 14px 16px;
  color: var(--text);
  font-size: 1rem;
  line-height: 1.5;
  max-height: 120px;
  outline: none;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.aicb-input:focus { border-color: rgba(124, 58, 237, 0.7); box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.18); }
.aicb-input::placeholder { color: #8ea2c2; }

.aicb-mic, .aicb-send {
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 14px;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: transform 0.16s ease, opacity 0.16s ease, box-shadow 0.16s ease;
}

.aicb-mic {
  background: rgba(148, 163, 184, 0.08);
  border: 1px solid rgba(148, 163, 184, 0.18);
  color: var(--text);
}
.aicb-mic.active {
  background: rgba(239, 68, 68, 0.16);
  border-color: rgba(239, 68, 68, 0.32);
  color: #fecaca;
  box-shadow: 0 8px 18px rgba(239, 68, 68, 0.18);
}

.aicb-send {
  background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%);
  color: white;
  box-shadow: 0 10px 20px rgba(59, 130, 246, 0.35);
}

.aicb-mic:hover:not(:disabled),
.aicb-send:hover:not(:disabled) { transform: translateY(-1px); }
.aicb-mic:disabled,
.aicb-send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}

@media (max-width: 640px) {
  .aicb-app { padding: 10px; }
  .aicb-shell {
    width: 100%;
    height: min(94vh, 860px);
    border-radius: 22px;
  }
  .aicb-header,
  .aicb-stats,
  .aicb-quick-prompts,
  .aicb-scroll,
  .aicb-inputbar,
  .aicb-error-banner {
    padding-left: 14px;
    padding-right: 14px;
  }
  .aicb-header { flex-direction: column; align-items: flex-start; }
  .aicb-brand { width: 100%; }
  .aicb-header-meta { width: 100%; justify-content: space-between; }
  .aicb-stats { grid-template-columns: 1fr; }
  .aicb-bubble { max-width: 86%; }
}
`;
