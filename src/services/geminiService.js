/**
 * Gemini Service Module
 * 
 * Handles all communication with Google's Generative AI API (Gemini).
 * Provides a clean abstraction layer for sending messages and receiving AI responses.
 * Implements the Service Layer pattern for API abstraction.
 */

import { getSystemPromptForText } from '../lib/chatConfig';

/** Default Gemini model to use if not specified in environment */
const DEFAULT_MODEL = 'gemini-2.0-flash';

/**
 * Retrieves the Gemini API key from environment variables.
 * 
 * @returns {string} The API key for authentication
 * @throws {Error} If API key is missing or invalid
 */
function getApiKey() {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_api_key_here') {
    throw new Error('Missing Gemini API key. Add VITE_GEMINI_API_KEY to the .env file.');
  }

  return apiKey;
}

/**
 * Retrieves the Gemini model name from environment variables.
 * 
 * @returns {string} Model name (e.g., 'gemini-2.0-flash')
 */
function getModelName() {
  return import.meta.env.VITE_GEMINI_MODEL || DEFAULT_MODEL;
}

export async function generateChatReply({ history, language, currentText }) {
  const apiKey = getApiKey();
  const modelName = getModelName();
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: getSystemPromptForText(currentText, language) }],
      },
      contents: history.map((message) => ({
        role: message.role === 'user' ? 'user' : 'model',
        parts: [{ text: message.text }],
      })),
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    const apiMessage = data?.error?.message || `Request failed with status ${response.status}`;
    throw new Error(apiMessage);
  }

  const blocked = data?.promptFeedback?.blockReason;
  if (blocked) {
    throw new Error(`The response was blocked (${blocked}). Please try a different wording.`);
  }

  const candidate = data?.candidates?.[0];
  const replyText =
    candidate?.content?.parts?.map((part) => part.text || '').join('').trim() ||
    'I couldn’t generate a reply right now. Please try again.';

  return replyText;
}
