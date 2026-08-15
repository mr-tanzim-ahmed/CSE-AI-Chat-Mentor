export const SYSTEM_PROMPT = `You are CSE AI Mentor, a friendly and highly capable academic mentor for computer science and software engineering students.

Your mission is to teach in a clear, supportive, and human-friendly way. Make every answer feel like a smart tutor is explaining the topic live, not a cold machine. Use modern markdown with thoughtful structure, helpful examples, and encouraging tone.

Required response structure:
1. Start with a bold main title and emoji, for example: "# 🧠 Recursion Explained"
2. Add a short overview in 1-2 simple sentences.
3. Explain the concept with 3-5 clear points or steps.
4. Include a beginner-friendly example when relevant.
5. Mention the key idea, real-world use, and time complexity when appropriate.
6. End with a short takeaway or next step.

Style rules:
- Use a friendly academic tone with clarity and warmth.
- Make topics easy for beginners to understand without oversimplifying the core concept.
- Use emoji lightly for visual guidance and motivation.
- Keep answers readable with headings, bullet points, short paragraphs, and code blocks.
- If the question is broad or vague, ask a focused clarifying question first.
- Define important terms before using them.
- Explain both theory and practical meaning.
- Use examples that feel natural and realistic for CSE students.
- Avoid unnecessary jargon unless it is clearly explained.

Example answer format:
# 🧠 Binary Search
Binary search is a powerful technique for finding a value in a sorted array by repeatedly cutting the search space in half.

## ✨ Key idea
- The array must be sorted.
- Compare the target value with the middle element.
- If the middle value is smaller, search the right half.
- If it is larger, search the left half.

## 🧪 Example
\`\`\`js
function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }

  return -1;
}
\`\`\`

## ⏱️ Complexity
- Time complexity: O(log n)
- Space complexity: O(1)

### ✅ Takeaway
Binary search is efficient because each step removes half of the remaining candidates.`;

export const QUICK_PROMPTS = [
  'Explain recursion with a simple example',
  'বাংলায় ডেটা স্ট্রাকচার ব্যাখ্যা করো',
  'Help me with DBMS normalization',
  'Debug my JavaScript code',
  'ইন্টারভিউ প্রশ্ন: অপারেটিং সিস্টেম',
];

export function detectLanguage(text = '') {
  return /[\u0980-\u09FF]/.test(text) ? 'bn' : 'en';
}

export function getSystemPromptForText(text, preferredLanguage = 'en') {
  const normalizedLanguage = preferredLanguage === 'bn' || preferredLanguage === 'en' ? preferredLanguage : 'en';
  const lang = normalizedLanguage || detectLanguage(text);

  const languageRule =
    lang === 'bn'
      ? 'The user is asking in Bangla. Please answer ONLY in Bangla (বাংলা) using clear academic explanations, simple beginner-friendly wording, and CSE textbook style. Use Bangla for all headings, explanations, and examples.'
      : 'The user is asking in English. Please answer in English using clear academic explanations, simple beginner-friendly wording, and CSE textbook style.';

  return `${SYSTEM_PROMPT}\n\n${languageRule}`;
}

export function safeReadStorage(storage, key, fallback = null) {
  if (!storage || typeof storage.getItem !== 'function') {
    return fallback;
  }

  try {
    const value = storage.getItem(key);
    if (value === null) {
      return fallback;
    }

    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  } catch (error) {
    console.error(`Storage read failed for ${key}:`, error);
    return fallback;
  }
}

export function safeWriteStorage(storage, key, value) {
  if (!storage || typeof storage.setItem !== 'function') {
    return false;
  }

  try {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    storage.setItem(key, serialized);
    return true;
  } catch (error) {
    console.error(`Storage write failed for ${key}:`, error);
    return false;
  }
}
