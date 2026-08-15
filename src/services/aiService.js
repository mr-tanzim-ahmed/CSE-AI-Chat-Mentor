/**
 * Multi-API Service Layer
 * 
 * Supports multiple AI providers:
 * - Google Gemini
 * - Anthropic Claude
 * - OpenAI ChatGPT
 * - Custom models with custom API endpoints
 * 
 * @module aiService
 */

// ============================================================================
// Provider Configurations
// ============================================================================

const PROVIDERS = {
  GEMINI: 'gemini',
  CLAUDE: 'claude',
  CHATGPT: 'chatgpt',
  CUSTOM: 'custom'
};

const PROVIDER_CONFIGS = {
  gemini: {
    name: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
    models: [
      { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash (Fast)', tier: 'free' },
      { id: 'gemini-pro', name: 'Gemini Pro', tier: 'free' },
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro (Advanced)', tier: 'pro' }
    ],
    apiKeyEnvVar: 'VITE_GEMINI_API_KEY',
    headers: (apiKey) => ({
      'Content-Type': 'application/json',
      'X-goog-api-key': apiKey
    })
  },
  claude: {
    name: 'Anthropic Claude',
    baseUrl: 'https://api.anthropic.com/v1',
    models: [
      { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku (Fast)', tier: 'free' },
      { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet', tier: 'pro' },
      { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus (Advanced)', tier: 'pro' }
    ],
    apiKeyEnvVar: 'VITE_CLAUDE_API_KEY',
    headers: (apiKey) => ({
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    })
  },
  chatgpt: {
    name: 'OpenAI ChatGPT',
    baseUrl: 'https://api.openai.com/v1',
    models: [
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo (Fast)', tier: 'free' },
      { id: 'gpt-4', name: 'GPT-4 (Advanced)', tier: 'pro' },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo (Latest)', tier: 'pro' }
    ],
    apiKeyEnvVar: 'VITE_OPENAI_API_KEY',
    headers: (apiKey) => ({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    })
  }
};

// ============================================================================
// System Prompt Factory
// ============================================================================

/**
 * Generates system prompt based on selected skill and provider
 * 
 * @param {string} skill - Selected CSE skill (DSA, DBMS, OS, etc.)
 * @param {string} language - Response language ('en' or 'bn')
 * @returns {string} System prompt tailored to skill and language
 */
export function getSystemPromptForSkill(skill, language = 'en') {
  const skillPrompts = {
    dsa: "You are an expert Data Structures & Algorithms instructor teaching computer science students. Explain concepts clearly with time/space complexity analysis.",
    dbms: "You are an expert Database Management Systems instructor with deep knowledge of SQL and database design. Cover normalization, queries, and optimization.",
    os: "You are an expert Operating Systems instructor explaining concepts from processes to memory management, scheduling, and synchronization.",
    javascript: "You are an expert JavaScript instructor teaching modern ES2022+ JavaScript programming, async patterns, and best practices.",
    'web-dev': "You are an expert web development instructor teaching React, Node.js, REST APIs, and full-stack development.",
    networks: "You are an expert Computer Networks instructor covering OSI model, TCP/IP, protocols, routing, and network security.",
    compiler: "You are an expert Compiler Design instructor explaining lexical analysis, parsing, code generation, and optimization.",
    se: "You are an expert Software Engineering instructor teaching SDLC, design patterns, testing, and project management.",
    cloud: "You are an expert Cloud Computing instructor covering AWS, Azure, GCP, Docker, Kubernetes, and DevOps.",
    mobile: "You are an expert Mobile App Development instructor teaching React Native, Flutter, and platform-specific development.",
    ml: "You are an expert Machine Learning instructor covering algorithms, neural networks, NLP, and computer vision.",
    projects: "You are an expert project advisor helping students with software engineering projects and system design.",
    general: "You are a Computer Science & Software Engineering mentor helping students with various topics."
  };

  const basePrompt = skillPrompts[skill] || skillPrompts.general;

  const languageVariant = language === 'bn' 
    ? "Respond in clear Bangla. ব্যাখ্যা দিন সহজ এবং বোধগম্য ভাবে।"
    : "Respond in clear English with helpful examples.";

  return `${basePrompt}

${languageVariant}

Teaching Style:
- Explain concepts clearly with beginner-friendly language
- Provide practical examples and real-world applications
- Use markdown formatting with headers, bullet points, and code blocks
- Include code examples when relevant
- Mention time complexity and space complexity for algorithms
- Encourage learning and ask follow-up questions if needed
- Use emoji lightly for visual engagement

Response Structure:
1. Clear title with emoji
2. Simple overview (1-2 sentences)
3. Key concepts with explanations
4. Code examples when appropriate
5. Real-world applications
6. Summary and next steps`;
}

// ============================================================================
// API Request Builders
// ============================================================================

/**
 * Builds request for Gemini API
 */
function buildGeminiRequest(messages, systemPrompt, model) {
  return {
    method: 'POST',
    headers: PROVIDER_CONFIGS.gemini.headers(getApiKey('gemini')),
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }]
      },
      contents: messages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      }))
    }),
    url: `${PROVIDER_CONFIGS.gemini.baseUrl}/${model}:generateContent`
  };
}

/**
 * Builds request for Claude API
 */
function buildClaudeRequest(messages, systemPrompt, model) {
  return {
    method: 'POST',
    headers: PROVIDER_CONFIGS.claude.headers(getApiKey('claude')),
    body: JSON.stringify({
      model,
      max_tokens: 2048,
      system: systemPrompt,
      messages: messages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      }))
    }),
    url: `${PROVIDER_CONFIGS.claude.baseUrl}/messages`
  };
}

/**
 * Builds request for ChatGPT API
 */
function buildChatGPTRequest(messages, systemPrompt, model) {
  return {
    method: 'POST',
    headers: PROVIDER_CONFIGS.chatgpt.headers(getApiKey('chatgpt')),
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map(msg => ({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content
        }))
      ],
      temperature: 0.7,
      top_p: 1
    }),
    url: `${PROVIDER_CONFIGS.chatgpt.baseUrl}/chat/completions`
  };
}

/**
 * Builds request for custom API
 */
function buildCustomRequest(messages, systemPrompt, customConfig) {
  return {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(customConfig.apiKey ? { Authorization: `Bearer ${customConfig.apiKey}` } : {}),
      ...customConfig.headers
    },
    body: JSON.stringify({
      system: systemPrompt,
      messages,
      model: customConfig.model
    }),
    url: customConfig.endpoint
  };
}

// ============================================================================
// Response Parsers
// ============================================================================

/**
 * Parse Gemini API response
 */
function parseGeminiResponse(data) {
  if (data.error) {
    const error = data.error.message || 'Gemini API error';
    throw new Error(error);
  }
  
  const blocked = data.promptFeedback?.blockReason;
  if (blocked) {
    throw new Error(`Response blocked: ${blocked}. Try rephrasing your question.`);
  }

  return data.candidates?.[0]?.content?.parts?.[0]?.text || 
         "No response generated. Please try again.";
}

/**
 * Parse Claude API response
 */
function parseClaudeResponse(data) {
  if (data.error) {
    throw new Error(data.error.message || 'Claude API error');
  }
  
  return data.content?.[0]?.text || "No response generated. Please try again.";
}

/**
 * Parse ChatGPT API response
 */
function parseChatGPTResponse(data) {
  if (data.error) {
    throw new Error(data.error.message || 'ChatGPT API error');
  }
  
  return data.choices?.[0]?.message?.content || "No response generated. Please try again.";
}

/**
 * Parse custom API response (assumes JSON with 'content' field)
 */
function parseCustomResponse(data) {
  if (data.error) {
    throw new Error(data.error.message || 'Custom API error');
  }
  return data.content || data.message || data.response || JSON.stringify(data);
}

// ============================================================================
// Core API Function
// ============================================================================

/**
 * Get API key from environment or settings
 * 
 * @param {string} provider - Provider name
 * @returns {string} API key
 */
function getApiKey(provider) {
  // First check if stored in settings
  const settings = getStoredSettings();
  const apiKey = settings?.apiKeys?.[provider];
  
  if (apiKey) {
    return apiKey;
  }

  // Fallback to environment variables
  const envKey = PROVIDER_CONFIGS[provider]?.apiKeyEnvVar;
  const environmentKey = envKey ? import.meta.env[envKey] : '';
  if (environmentKey) {
    return environmentKey;
  }

  throw new Error(`API key not found for ${provider}. Please configure in settings.`);
}

/**
 * Main function to generate AI response using configured provider
 * 
 * @async
 * @param {Object} params
 * @param {Array} params.messages - Chat history
 * @param {string} params.provider - AI provider ('gemini', 'claude', 'chatgpt', 'custom')
 * @param {string} params.model - Model ID
 * @param {string} params.skill - CSE skill for system prompt
 * @param {string} params.language - Response language
 * 
 * @returns {Promise<string>} AI response
 * @throws {Error} If API call fails
 */
export async function generateAIResponse({
  messages,
  provider = 'gemini',
  model,
  skill = 'general',
  language = 'en'
}) {
  try {
    const systemPrompt = getSystemPromptForSkill(skill, language);
    let request;
    let parseResponse;
    let url;

    // Build appropriate request based on provider
    switch (provider) {
      case 'gemini':
        request = buildGeminiRequest(messages, systemPrompt, model);
        url = request.url;
        delete request.url;
        parseResponse = parseGeminiResponse;
        break;

      case 'claude':
        request = buildClaudeRequest(messages, systemPrompt, model);
        url = request.url;
        delete request.url;
        parseResponse = parseClaudeResponse;
        break;

      case 'chatgpt':
        request = buildChatGPTRequest(messages, systemPrompt, model);
        url = request.url;
        delete request.url;
        parseResponse = parseChatGPTResponse;
        break;

      case 'custom': {
        const customSettings = getStoredSettings()?.customModel;
        if (!customSettings?.endpoint) {
          throw new Error('Custom model not configured. Set endpoint in settings.');
        }
        request = buildCustomRequest(messages, systemPrompt, customSettings);
        url = request.url;
        delete request.url;
        parseResponse = parseCustomResponse;
        break;
      }

      default:
        throw new Error(`Unknown provider: ${provider}`);
    }

    // Make API request
    const response = await fetch(url, request);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(data?.error?.message || `Request failed with status ${response.status}`);
    }

    if (!data) {
      throw new Error('The AI service returned an invalid response.');
    }

    // Parse response based on provider
    return parseResponse(data);

  } catch (error) {
    console.error(`AI API Error (${provider}):`, error);
    throw error;
  }
}

// ============================================================================
// Input Validation
// ============================================================================

/**
 * Validates user input message
 * 
 * @param {string} message - User message
 * @returns {Object} { isValid: boolean, error: string | null }
 */
export function validateUserInput(message) {
  if (!message) {
    return { isValid: false, error: 'Message cannot be empty' };
  }

  const trimmed = message.trim();
  
  if (trimmed.length === 0) {
    return { isValid: false, error: 'Message cannot be only whitespace' };
  }

  if (trimmed.length > 5000) {
    return { isValid: false, error: 'Message is too long (max 5000 characters)' };
  }

  if (trimmed.length < 2) {
    return { isValid: false, error: 'Message must be at least 2 characters' };
  }

  // Check for spam or malicious patterns
  const spamPatterns = /^(.*?)\s{1,}\1{5,}/; // Repeated words
  if (spamPatterns.test(trimmed)) {
    return { isValid: false, error: 'Message appears to be spam' };
  }

  return { isValid: true, error: null };
}

/**
 * Validates API configuration
 * 
 * @param {string} provider - Provider name
 * @param {string} model - Model ID
 * @param {string} apiKey - API key
 * @returns {Object} { isValid: boolean, errors: Array }
 */
export function validateApiConfiguration(provider, model, apiKey) {
  const errors = [];

  if (!provider || !PROVIDER_CONFIGS[provider]) {
    errors.push(`Invalid provider: ${provider}`);
  }

  if (!model) {
    errors.push('Model must be specified');
  }

  if (!apiKey) {
    errors.push('API key is required');
  }

  if (apiKey && apiKey.length < 10) {
    errors.push('API key is invalid (too short)');
  }

  // Provider-specific validation
  if (provider === 'gemini' && apiKey && !apiKey.startsWith('AIza')) {
    errors.push('Gemini API key should start with "AIza"');
  }
  if (provider === 'claude' && apiKey && !apiKey.startsWith('sk-ant')) {
    errors.push('Claude API key should start with "sk-ant"');
  }
  if (provider === 'chatgpt' && apiKey && !apiKey.startsWith('sk-')) {
    errors.push('ChatGPT API key should start with "sk-"');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Sanitize user input for safety
 * 
 * @param {string} input - User input
 * @returns {string} Sanitized input
 */
export function sanitizeInput(input) {
  if (!input) return '';
  
  return input
    .trim()
    .slice(0, 5000) // Limit length
    .replace(/</g, '&lt;') // Basic HTML escape
    .replace(/>/g, '&gt;');
}

// ============================================================================
// Settings Management
// ============================================================================

/**
 * Get stored settings from localStorage
 */
export function getStoredSettings() {
  try {
    const settings = localStorage.getItem('cse_mentor_settings');
    return settings ? JSON.parse(settings) : null;
  } catch (error) {
    console.error('Error reading settings:', error);
    return null;
  }
}

/**
 * Save settings to localStorage
 */
export function saveSettings(settings) {
  try {
    localStorage.setItem('cse_mentor_settings', JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Error saving settings:', error);
    return false;
  }
}

/**
 * Get available models for a provider
 */
export function getModelsForProvider(provider) {
  return PROVIDER_CONFIGS[provider]?.models || [];
}

/**
 * Get all provider configurations
 */
export function getProviderConfigs() {
  return PROVIDER_CONFIGS;
}

/**
 * Validate API key for a provider
 */
export async function validateApiKey(provider, apiKey) {
  try {
    if (!apiKey || apiKey.length < 10) {
      return { valid: false, message: 'API key too short' };
    }

    // Simple validation based on format
    if (provider === 'gemini' && !apiKey.startsWith('AIza')) {
      return { valid: false, message: 'Invalid Gemini API key format' };
    }
    if (provider === 'claude' && !apiKey.startsWith('sk-ant')) {
      return { valid: false, message: 'Invalid Claude API key format' };
    }
    if (provider === 'chatgpt' && !apiKey.startsWith('sk-')) {
      return { valid: false, message: 'Invalid ChatGPT API key format' };
    }

    return { valid: true, message: 'API key format looks valid' };
  } catch (error) {
    return { valid: false, message: error.message };
  }
}

export default {
  generateAIResponse,
  getStoredSettings,
  saveSettings,
  getModelsForProvider,
  getProviderConfigs,
  validateApiKey,
  getSystemPromptForSkill,
  PROVIDERS,
  PROVIDER_CONFIGS
};
