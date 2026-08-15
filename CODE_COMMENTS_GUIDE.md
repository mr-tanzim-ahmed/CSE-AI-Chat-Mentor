# Code Comments and Documentation Guide

This file provides detailed documentation of all functions, hooks, and utilities with their purposes, parameters, and usage examples.

---

## Service Layer

### `src/services/geminiService.js`

#### `generateChatReply(params)`
**Purpose**: Sends user message to Gemini API and returns AI response

**Parameters**:
```javascript
{
  history: Array<{role: 'user'|'model', text: string}>,  // Chat history
  language: 'en'|'bn',                                    // Response language
  currentText: string                                      // User's current message
}
```

**Returns**: `Promise<string>` - AI-generated response text

**Workflow**:
1. Validates API credentials
2. Constructs request with system prompt and chat history
3. Sends POST to Gemini endpoint
4. Validates response (checks for errors and content blocks)
5. Extracts and returns generated text

**Error Handling**:
- Throws if API key missing
- Returns friendly error message if API fails
- Detects if response blocked by safety filters

---

## Hooks (State & Logic)

### `src/features/chat/hooks/useChatSession.js`

#### `useChatSession()`
**Purpose**: Manages chat history, persistence, and message creation

**Returns Object**:
```javascript
{
  messages: Array,                    // Array of message objects
  chatCount: number,                  // Number of user messages
  appendMessage: (msg) => void,      // Add message to history
  replaceSession: (msgs) => void,    // Replace entire session
  clearSession: () => void,           // Clear all messages
  createUserMessage: (text) => obj,  // Create user message object
  createAssistantMessage: (text) => obj  // Create AI message object
}
```

**Message Object Format**:
```javascript
{
  id: string,              // Unique ID (timestamp + type)
  role: 'user'|'model',    // Who sent the message
  text: string,            // Message content
  time: string,            // Formatted time string
  error: boolean           // Whether message is an error
}
```

**Storage**: Uses LocalStorage with key `STORAGE_KEYS.session`

---

### `src/hooks/useSpeechRecognition.js`

#### `useSpeechRecognition(params)`
**Purpose**: Captures voice input using Web Speech API

**Parameters**:
```javascript
{
  enabled: boolean,                      // Feature enabled?
  language: 'en-US'|'bn-BD',            // Language for recognition
  onTranscript: (text: string) => void  // Callback on speech detected
}
```

**Returns Object**:
```javascript
{
  listening: boolean,     // Currently recording?
  error: string,          // Error message if any
  start: () => boolean,   // Start listening (returns success)
  stop: () => void        // Stop listening
}
```

**Supported Languages**:
- `'en-US'` - English (US)
- `'bn-BD'` - Bengali (Bangladesh)

**Error Cases**:
- Browser doesn't support Web Speech API
- Microphone not available
- User denies microphone permission
- Feature disabled in settings

---

### `src/hooks/useTextToSpeech.js`

#### `useTextToSpeech()`
**Purpose**: Converts text to speech using Web Speech Synthesis API

**Returns Object**:
```javascript
{
  reading: boolean,                      // Currently speaking?
  error: string,                         // Error message if any
  readText: (text, lang) => boolean,    // Speak text (returns success)
  stop: () => void                       // Stop speaking
}
```

**Parameters for readText()**:
- `text: string` - Text to speak
- `lang: 'en-US'|'bn-BD'` - Language for speech (default: 'en-US')

**Supported Languages**:
- `'en-US'` - English
- `'bn-BD'` - Bengali

**Error Cases**:
- Browser doesn't support Web Speech Synthesis API
- No text provided
- Speech synthesis fails

---

### `src/features/chat/hooks/useChatLanguage.js`

#### `useChatLanguage()`
**Purpose**: Manages language preference for chat

**Returns Object**:
```javascript
{
  language: 'en'|'bn',            // Current language code
  setLanguage: (lang) => void     // Update language
}
```

**Persistence**: Saves to LocalStorage with key `STORAGE_KEYS.language`

---

### `src/features/chat/hooks/useVoicePreferences.js`

#### `useVoicePreferences()`
**Purpose**: Manages voice feature toggle settings

**Returns Object**:
```javascript
{
  voiceInputEnabled: boolean,          // Voice input enabled?
  setVoiceInputEnabled: (bool) => void // Toggle voice input
}
```

**Persistence**: Saves to LocalStorage with key `STORAGE_KEYS.voiceEnabled`

---

## Utilities

### `src/shared/utils/storage.js`

#### `safeReadStorage(storage, key, fallback)`
**Purpose**: Safely read from LocalStorage with error handling and JSON parsing

**Parameters**:
- `storage`: Window.localStorage object
- `key`: String key to read
- `fallback`: Default value if key doesn't exist or errors occur

**Returns**: Parsed value or fallback

**Error Handling**:
- Catches JSON parse errors
- Catches storage access errors
- Returns fallback gracefully

**Example**:
```javascript
const messages = safeReadStorage(
  window.localStorage, 
  'chat_messages', 
  [] // fallback to empty array
);
```

---

#### `safeWriteStorage(storage, key, value)`
**Purpose**: Safely write to LocalStorage with error handling and JSON serialization

**Parameters**:
- `storage`: Window.localStorage object
- `key`: String key to write
- `value`: Value to store (auto-serialized if not string)

**Returns**: `boolean` - Success/failure

**Error Handling**:
- Catches serialization errors
- Catches storage quota exceeded errors
- Logs errors to console

**Example**:
```javascript
const success = safeWriteStorage(
  window.localStorage,
  'chat_messages',
  [{role: 'user', text: '...'}]
);
```

---

### `src/features/chat/utils/language.js`

#### `getLanguagePreference(code)`
**Purpose**: Converts short language code to full locale code

**Mapping**:
- `'en'` → `'en-US'` (for Web Speech APIs)
- `'bn'` → `'bn-BD'` (for Web Speech APIs)

**Used By**: Speech Recognition and Text-to-Speech hooks

---

#### `detectLanguage(text)`
**Purpose**: Detects language of text (for future enhancement)

**Returns**: Language code (`'en'` or `'bn'`)

---

## Configuration

### `src/lib/chatConfig.js`

#### `getSystemPromptForText(text, language)`
**Purpose**: Returns appropriate system prompt based on question content and language

**System Prompt**: Defines AI behavior, response style, and format requirements

**Includes**:
- Academic mentoring persona
- Response structure (title, overview, key points, examples)
- Markdown formatting guidelines
- Tone: Friendly, clear, educational

---

### `src/features/chat/constants.js`

**QUICK_PROMPTS**: Array of suggested questions

**DEFAULT_LANGUAGE**: 'en' (English)

**STORAGE_KEYS**:
- `session` - Chat messages storage key
- `language` - Language preference key
- `voiceEnabled` - Voice feature toggle key

---

## Components

### `src/features/chat/components/ChatComposer.jsx`

**Purpose**: Message input UI component

**Props**:
- `input` - Current input text
- `loading` - Is API loading?
- `listening` - Is mic active?
- `onInputChange` - Handle text changes
- `onKeyDown` - Handle keyboard events
- `onSend` - Handle send button
- `onMicStart` - Handle mic press start
- `onMicEnd` - Handle mic press end

---

### `src/features/chat/components/ChatMessageList.jsx`

**Purpose**: Display message history

**Props**:
- `messages` - Array of message objects
- `loading` - Is API loading?

---

### `src/features/chat/ChatBot.jsx`

**Purpose**: Main chat container component

**Key Features**:
- Orchestrates all hooks and services
- Handles message sending flow
- Manages voice input/output
- Saves session to storage
- Responsive height management

**Key Methods**:
- `sendMessage()` - Send text to AI
- `handleTranscript()` - Handle voice input
- `handleReadLastAnswer()` - Speak last AI response
- `handleClearSession()` - Reset chat
- `handleMicPressStart/End()` - Control mic

---

## Data Flow Diagram

```
User Input (Text or Voice)
         ↓
   ChatComposer or useSpeechRecognition
         ↓
   ChatBot.sendMessage()
         ↓
   useChatSession.createUserMessage()
         ↓
   geminiService.generateChatReply()
         ↓
   Gemini API
         ↓
   Response processing
         ↓
   useChatSession.appendMessage()
         ↓
   safeWriteStorage() → LocalStorage
         ↓
   ChatMessageList re-renders
         ↓
   useTextToSpeech.readText() (if enabled)
```

---

## Environment Variables

Create `.env` in project root:

```
# Required
VITE_GEMINI_API_KEY=your_api_key_here

# Optional
VITE_GEMINI_MODEL=gemini-2.0-flash
```

---

## Common Patterns Used

### 1. **Custom Hooks for Logic**
Extract component logic into reusable hooks following React best practices.

### 2. **Service Layer for APIs**
Centralize external API calls in dedicated service modules.

### 3. **Storage Abstraction**
Safe wrappers around browser APIs with error handling and defaults.

### 4. **Error Handling**
Try-catch blocks, graceful fallbacks, and user-friendly error messages.

### 5. **Composition Over Inheritance**
Use React hooks and composition instead of class hierarchies.

---

## Testing Guide

### Testing Hooks
```javascript
import { renderHook, act } from '@testing-library/react';
import { useChatSession } from './useChatSession';

test('useChatSession initializes with welcome message', () => {
  const { result } = renderHook(() => useChatSession());
  expect(result.current.messages).toHaveLength(1);
  expect(result.current.messages[0].text).toContain('CSE mentor');
});
```

### Testing Services
```javascript
import { generateChatReply } from './geminiService';

test('generateChatReply returns string', async () => {
  const response = await generateChatReply({
    history: [],
    language: 'en',
    currentText: 'test'
  });
  expect(typeof response).toBe('string');
});
```

---

## Debugging Tips

1. **Check .env File**
   - Verify `VITE_GEMINI_API_KEY` is set correctly
   - Use `console.log(import.meta.env)` to debug

2. **LocalStorage Issues**
   - Open DevTools → Application → Local Storage
   - Check keys: `aichat_session`, `aichat_language`, `aichat_voice_enabled`

3. **Voice Feature**
   - Check browser support (Chrome, Edge, Safari)
   - Verify microphone permissions
   - Check browser console for errors

4. **API Errors**
   - Check network tab for API requests
   - Verify API key has correct permissions
   - Check Gemini API quota/billing

