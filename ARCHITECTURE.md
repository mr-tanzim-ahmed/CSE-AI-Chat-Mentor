# 🏗️ CSE AI Chat Mentor - Software Architecture

## Table of Contents
1. [Overview](#overview)
2. [Architecture Pattern](#architecture-pattern)
3. [Project Structure](#project-structure)
4. [Design Patterns Used](#design-patterns-used)
5. [Module Responsibilities](#module-responsibilities)
6. [Data Flow](#data-flow)
7. [OOP Principles](#oop-principles)
8. [Extension Points](#extension-points)

---

## Overview

**CSE AI Chat Mentor** is a modern web application built with React and Vite that provides AI-powered academic mentoring for Computer Science and Software Engineering students. The application follows a **Layered Architecture** pattern with clear separation of concerns:

- **Presentation Layer**: React components and UI composition
- **Logic Layer**: Custom React hooks managing business logic
- **Service Layer**: External API integrations and data transformations
- **Storage Layer**: Persistent data management using browser LocalStorage
- **Configuration Layer**: Environment-based settings and prompts

---

## Architecture Pattern

### Layered Architecture (N-Tier)

```
┌─────────────────────────────────────────┐
│    Presentation Layer (React JSX)       │
│  ChatBot, ChatComposer, ChatMessageList │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│    Logic Layer (Custom Hooks)           │
│  useChatSession, useSpeechRecognition   │
│  useTextToSpeech, useChatLanguage       │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│    Service Layer (External APIs)        │
│  geminiService, speechSynthesis API     │
│  speechRecognition API                  │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│    Configuration & Utilities Layer      │
│  chatConfig, storage utilities          │
│  language detection                     │
└─────────────────────────────────────────┘
```

---

## Project Structure

```
src/
├── App.jsx                          # Root application component
├── AIChatBot.jsx                    # Bot personality and behavior
│
├── features/
│   └── chat/                        # Chat feature module
│       ├── ChatBot.jsx              # Main chat container component
│       ├── constants.js             # Feature-specific constants
│       │
│       ├── components/              # Presentational components
│       │   ├── ChatComposer.jsx     # Message input UI
│       │   └── ChatMessageList.jsx  # Message display UI
│       │
│       ├── hooks/                   # Feature-specific logic hooks
│       │   ├── useChatLanguage.js   # Language preference management
│       │   ├── useChatSession.js    # Chat history & messages
│       │   └── useVoicePreferences.js # Voice feature settings
│       │
│       └── utils/                   # Feature utilities
│           └── language.js          # Language detection & helpers
│
├── hooks/                           # Shared application hooks
│   ├── useSpeechRecognition.js      # Voice input capture
│   └── useTextToSpeech.js           # Voice output synthesis
│
├── services/                        # External API integrations
│   └── geminiService.js             # Google Gemini API wrapper
│
├── lib/                             # Core configuration & logic
│   ├── chatConfig.js                # System prompts & AI behavior
│   └── chatConfig.test.js           # Configuration tests
│
├── shared/                          # Shared utilities
│   ├── ui/                          # Shared UI components (future)
│   └── utils/
│       └── storage.js               # LocalStorage abstraction
│
└── assets/                          # Static assets (images, icons)
```

---

## Design Patterns Used

### 1. **Custom Hooks Pattern** (React Composition)
**Purpose**: Encapsulate stateful logic and side effects

**Examples**:
- `useChatSession()` - Manages chat history state and persistence
- `useSpeechRecognition()` - Wraps Web Speech API
- `useTextToSpeech()` - Wraps Web Speech Synthesis API

**Benefits**:
- Reusable logic across components
- Separation of concerns
- Testable and maintainable

### 2. **Service Layer Pattern**
**Purpose**: Centralize external API calls and business logic

**Example**: `geminiService.js`
- Encapsulates Gemini API communication
- Handles authentication (API key management)
- Error handling and response parsing
- Model configuration

**Benefits**:
- Single source of truth for API calls
- Easy to mock for testing
- Decouples components from API details

### 3. **Configuration Externalization Pattern**
**Purpose**: Separate configuration from code logic

**Files**:
- `chatConfig.js` - System prompts, AI behavior
- `.env` - Environment variables (API keys, model names)
- `constants.js` - Application constants

**Benefits**:
- Easy to modify behavior without code changes
- Support for different environments
- Secure credential management

### 4. **Facade Pattern** (Storage Utilities)
**Purpose**: Provide simplified interface to complex subsystem (LocalStorage)

**Example**: `safeReadStorage()`, `safeWriteStorage()`
- Handles error cases gracefully
- Provides JSON serialization
- Single point of maintenance

**Benefits**:
- Consistent storage access
- Built-in error handling
- Easy to swap implementation (e.g., to IndexedDB)

### 5. **Observer Pattern** (React State Management)
**Purpose**: Components react to state changes

**Implementation**:
- State updates in hooks trigger component re-renders
- Event handlers propagate changes up the tree

### 6. **Strategy Pattern** (Language Handling)
**Purpose**: Different behavior based on language selection

**Example**: `getLanguagePreference()` returns locale code
- Speech Recognition: `'en-US'` vs `'bn-BD'`
- System prompts: English vs Bangla variants

---

## Module Responsibilities

### Presentation Components

| Component | Responsibility | Props |
|-----------|-----------------|-------|
| `ChatBot.jsx` | Orchestrate chat flow, manage state, handle user interactions | None (root) |
| `ChatComposer.jsx` | Render message input UI, capture user input | input, onInputChange, onSend, onMicStart, onMicEnd |
| `ChatMessageList.jsx` | Display message history with formatting | messages, loading |

### Logic Hooks

| Hook | Responsibility | Returns |
|------|-----------------|---------|
| `useChatSession()` | Manage messages, chat count, save/load from storage | messages, appendMessage, createUserMessage, etc. |
| `useSpeechRecognition()` | Capture voice input using Web Speech API | listening, start, stop, error |
| `useTextToSpeech()` | Synthesize speech output | reading, readText, stop, error |
| `useChatLanguage()` | Manage language preference | language, setLanguage |
| `useVoicePreferences()` | Manage voice feature toggles | voiceInputEnabled, setVoiceInputEnabled |

### Services

| Service | Responsibility |
|---------|-----------------|
| `geminiService.js` | Communicate with Google Gemini API, handle requests/responses |

### Utilities

| Utility | Responsibility |
|---------|-----------------|
| `storage.js` | Safe LocalStorage read/write with error handling |
| `language.js` | Language detection and preference helpers |
| `chatConfig.js` | System prompts and AI configuration |

---

## Data Flow

### Message Sending Flow

```
User Input (Text or Voice)
         ↓
   ChatComposer
         ↓
  handleInputChange / handleTranscript
         ↓
   setInput(state)
         ↓
  sendMessage()
         ↓
  createUserMessage()
         ↓
  appendMessage() → messages state update
         ↓
  generateChatReply() [API call via geminiService]
         ↓
  API Response parsing
         ↓
  createAssistantMessage()
         ↓
  appendMessage() → messages state update
         ↓
  safeWriteStorage() → LocalStorage persistence
         ↓
  ChatMessageList re-renders
         ↓
  readText() (if voice output enabled)
```

### Session Persistence Flow

```
Messages State Updates
         ↓
  useEffect listens to [messages]
         ↓
  safeWriteStorage() to LocalStorage
         ↓
  On App Reload
         ↓
  getSavedSession() from LocalStorage
         ↓
  useChatSession() initializes with saved messages
```

---

## OOP Principles

### 1. **Encapsulation**
- ✅ Custom hooks encapsulate state and logic
- ✅ Service layer hides API complexity
- ✅ Storage utilities abstract LocalStorage access

### 2. **Abstraction**
- ✅ Components don't know about API details
- ✅ Hooks abstract Web API (Speech Recognition, TTS)
- ✅ Configuration layer abstracts system prompts

### 3. **Single Responsibility Principle (SRP)**
- ✅ Each hook manages one concern (session, voice, language)
- ✅ Each component has single purpose (compose, display, orchestrate)
- ✅ Each utility does one thing (storage, language, config)

### 4. **Don't Repeat Yourself (DRY)**
- ✅ Common logic extracted to hooks
- ✅ Storage operations centralized
- ✅ Message formatting logic reused

### 5. **Dependency Inversion**
- ✅ Components depend on hooks (abstractions), not implementations
- ✅ Services are injected through function parameters

---

## Extension Points

### Adding New Features

#### 1. Add a New Language
```javascript
// chatConfig.js - Add language variant
export function getSystemPromptForText(text, language) {
  if (language === 'es') return SPANISH_PROMPT; // Add this
  // ...
}

// constants.js - Update language options
export const LANGUAGES = ['en', 'bn', 'es']; // Add 'es'
```

#### 2. Add New API Integration
```javascript
// services/newService.js
export async function fetchDataFromAPI(params) {
  // Implement service following geminiService pattern
}

// ChatBot.jsx - Use in sendMessage()
const result = await fetchDataFromAPI({...});
```

#### 3. Add New Persistent Feature
```javascript
// constants.js - Add storage key
export const STORAGE_KEYS = {
  session: 'aichat_session',
  preferences: 'aichat_preferences', // Add this
};

// features/chat/hooks/usePreferences.js - Create hook
export function usePreferences() {
  const [pref, setPref] = useState(() => getSavedPreferences());
  // Save to storage on change...
}
```

#### 4. Add Analytics or Logging
```javascript
// services/analyticsService.js
export function trackEvent(eventName, data) {
  // Send to analytics provider
}

// ChatBot.jsx - Track user interactions
const sendMessage = async (text) => {
  trackEvent('message_sent', { language, length: text.length });
  // ...
};
```

---

## Best Practices Implemented

✅ **Error Handling**: Try-catch blocks, graceful fallbacks  
✅ **API Key Security**: Environment variables, runtime validation  
✅ **Browser Compatibility**: Feature detection, fallback messages  
✅ **Performance**: Memoization, callback optimization, lazy state  
✅ **Accessibility**: ARIA labels, semantic HTML  
✅ **Responsive Design**: Viewport height tracking, mobile optimized  
✅ **Code Organization**: Logical folder structure, clear naming  
✅ **Testing**: Testable hook design, service isolation  

---

## Development Workflow

### Local Development
```bash
npm install          # Install dependencies
npm run dev          # Start dev server
npm run lint         # Check code quality
npm run test         # Run tests
```

### Build for Production
```bash
npm run build        # Create optimized build
npm run preview      # Preview production build
```

### Environment Setup
```
.env (in root)
VITE_GEMINI_API_KEY=your_api_key_here
VITE_GEMINI_MODEL=gemini-2.0-flash
```

---

## Future Improvements

- [ ] Implement Service Worker for offline support
- [ ] Add message search/filtering
- [ ] Implement persistent database (instead of LocalStorage)
- [ ] Add user authentication
- [ ] Create admin dashboard for monitoring
- [ ] Add more language support
- [ ] Implement caching layer for repeated questions
- [ ] Add typing indicators
- [ ] Support file uploads (documents, code)
- [ ] Add export chat as PDF
- [ ] Real-time collaboration features

---

## Troubleshooting

### API Key Issues
Check `.env` file exists in project root with valid `VITE_GEMINI_API_KEY`

### Voice Features Not Working
Verify browser supports Web Speech API (Chrome, Edge, Safari)

### Messages Not Persisting
Check browser LocalStorage is enabled and quota not exceeded

### Styling Issues
Clear browser cache and restart dev server

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines on adding features or fixing bugs.

