# CSE AI Chat Mentor

CSE AI Mentor is a modern AI-powered academic assistant for computer science and software engineering students. It helps learners explore DSA, DBMS, operating systems, JavaScript, and project guidance through an interactive chat interface with multilingual support and voice features.

## Features

- AI-powered academic guidance using Gemini API
- English and Bangla language support
- Voice input using browser speech recognition
- AI response playback using text-to-speech
- Persistent chat sessions in browser local storage
- Modern, responsive interface with polished UX
- Modular project structure for easier maintenance

## Tech Stack

- React + Vite
- JavaScript
- Gemini API
- Lucide React icons
- React Markdown

## Project Structure

```bash
src/
  App.jsx
  features/
    chat/
      ChatBot.jsx
      constants.js
      components/
      hooks/
      utils/
  hooks/
  lib/
  services/
  shared/
```

## Prerequisites

- Node.js 18+
- npm
- Gemini API key

## Setup

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the project root:

```env
VITE_GEMINI_API_KEY=your_api_key_here
VITE_GEMINI_MODEL=gemini-2.0-flash
```

4. Run the application:

```bash
npm run dev
```

5. Open the local URL shown in the terminal.

## Production Build

```bash
npm run build
```

## Tests

```bash
npm test
```

## Notes

- Never commit your real `.env` file to GitHub.
- Keep `.env` in `.gitignore`.
- For GitHub publishing, push the repo without including the credential file.

## Publish to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```

## License

This project is intended for educational and personal use.
