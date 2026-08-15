import { useCallback, useEffect, useRef, useState } from 'react';

import { ArrowRight, BrainCircuit, MessageSquareText, RotateCcw, ShieldCheck, Sparkles, Volume, Volume2, VolumeX, Settings as SettingsIcon } from 'lucide-react';

import { QUICK_PROMPTS, STORAGE_KEYS } from './constants';
import { useChatLanguage } from './hooks/useChatLanguage';
import { useChatSession } from './hooks/useChatSession';
import { useVoicePreferences } from './hooks/useVoicePreferences';
import { useSettings } from './hooks/useSettings';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import { generateChatReply } from '../../services/geminiService';
import { generateAIResponse } from '../../services/aiService';
import { getLanguagePreference } from './utils/language';
import { safeWriteStorage } from '../../shared/utils/storage';
import { ChatComposer } from './components/ChatComposer';
import { ChatMessageList } from './components/ChatMessageList';
import { SettingsPanel } from './components/SettingsPanel';
import { SkillSelector } from './components/SkillSelector';

export default function ChatBot() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState('dsa');

  const { language, setLanguage } = useChatLanguage();
  const { voiceInputEnabled, setVoiceInputEnabled } = useVoicePreferences();
  const { messages, chatCount, appendMessage, clearSession, createUserMessage } = useChatSession();
  const { settings, updateSetting } = useSettings();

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
  const visibleError = errorMessage || speechError || ttsError;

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
    if (reading) {
      stopReading();
      setErrorMessage('');
      return;
    }

    if (!settings.voiceOutputEnabled) {
      setErrorMessage('Voice output is disabled in Settings. Enable it to read answers aloud.');
      return;
    }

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
        const useConfiguredProvider = settings.provider === 'custom'
          ? settings.customModel?.enabled && settings.customModel?.endpoint
          : Boolean(settings.apiKeys?.[settings.provider]);
        
        let replyText;
        if (useConfiguredProvider) {
          replyText = await generateAIResponse({
            messages: nextHistory.map(m => ({
              role: m.role === 'model' ? 'assistant' : m.role,
              content: m.text
            })),
            provider: settings.provider,
            model: settings.model,
            skill: selectedSkill,
            language
          });
        } else {
          replyText = await generateChatReply({
            history: nextHistory,
            language: getLanguagePreference(language),
            currentText: text,
          });
        }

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
    [appendMessage, createUserMessage, input, language, loading, messages, settings, selectedSkill]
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
              onClick={() => {
                const nextValue = !voiceInputEnabled;
                setVoiceInputEnabled(nextValue);
                updateSetting('voiceInputEnabled', nextValue);
              }}
              title={voiceInputEnabled ? 'Disable voice input' : 'Enable voice input'}
              aria-label={voiceInputEnabled ? 'Disable voice' : 'Enable voice'}
            >
              {voiceInputEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            <select
              className="aicb-header-select"
              value={language}
              onChange={(event) => {
                setLanguage(event.target.value);
                updateSetting('language', event.target.value);
              }}
              aria-label="Select language"
            >
              <option value="en">EN</option>
              <option value="bn">বাংলা</option>
            </select>

            <button
              type="button"
              className={`aicb-header-btn ${reading ? 'is-active' : ''}`}
              onClick={handleReadLastAnswer}
              title={reading ? 'Stop reading aloud' : 'Read the last AI answer aloud'}
              aria-label={reading ? 'Stop reading aloud' : 'Read the last answer aloud'}
            >
              {reading ? <VolumeX size={16} /> : <Volume size={16} />}
            </button>

            <button
              type="button"
              className={`aicb-header-btn ${showSettings ? 'is-active' : ''}`}
              onClick={() => setShowSettings(!showSettings)}
              title="Open settings"
              aria-label="Settings"
            >
              <SettingsIcon size={16} />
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
          <div className="aicb-skill-selector-wrapper">
            <SkillSelector selectedSkillId={selectedSkill} onSkillChange={setSelectedSkill} />
          </div>
          {QUICK_PROMPTS[selectedSkill].map((prompt) => (
            <button key={prompt} type="button" className="quick-prompt" onClick={() => sendMessage(prompt)}>
              {prompt}
              <ArrowRight size={14} />
            </button>
          ))}
        </div>

        <ChatMessageList messages={messages} loading={loading} scrollRef={scrollRef} />

        {visibleError && <div className="aicb-error-banner">{visibleError}</div>}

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

        <footer className="aicb-footer">
          © {new Date().getFullYear()} CSE AI Mentor. All rights reserved.
        </footer>
      </div>

      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onLanguageChange={setLanguage}
        onVoiceInputEnabledChange={setVoiceInputEnabled}
      />
    </div>
  );
}

