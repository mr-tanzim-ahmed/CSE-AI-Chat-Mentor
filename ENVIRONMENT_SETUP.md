# Environment Setup Guide

Complete guide for setting up your development and production environments for CSE AI Chat Mentor.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Environment Variables](#environment-variables)
4. [IDE Setup](#ide-setup)
5. [Gemini API Setup](#gemini-api-setup)
6. [Browser Setup](#browser-setup)
7. [Production Setup](#production-setup)
8. [Docker Setup](#docker-setup)

---

## Prerequisites

### System Requirements

```
Minimum:
- OS: Windows 10, macOS 10.15, or Linux (Ubuntu 18.04+)
- Processor: Intel i5 or equivalent
- RAM: 4GB
- Storage: 500MB free space

Recommended:
- OS: Windows 11, macOS 12+, or Linux (Ubuntu 20.04+)
- Processor: Intel i7 or Apple M1+
- RAM: 8GB+
- Storage: 1GB free space
```

### Software Requirements

| Requirement | Version | Installation |
|-------------|---------|--------------|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| npm | 9+ | Comes with Node.js |
| Git | 2.0+ | [git-scm.com](https://git-scm.com) |

### Verify Installation

```bash
# Check Node.js version
node --version
# Output: v18.x.x or higher

# Check npm version
npm --version
# Output: 9.x.x or higher

# Check Git version
git --version
# Output: git version 2.x.x
```

---

## Local Development Setup

### Step 1: Clone Repository

```bash
# Option A: Using Git
git clone https://github.com/yourusername/cse-ai-chat-mentor.git
cd cse-ai-chat-mentor

# Option B: Download ZIP
# Download from GitHub and extract
```

### Step 2: Install Dependencies

```bash
# Install all required packages
npm install

# Verify installation
npm list
# Should show all dependencies without errors
```

### Step 3: Set Up Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env file with your values
# On Windows:
notepad .env
# On macOS/Linux:
nano .env
```

### Step 4: Start Development Server

```bash
# Start Vite development server
npm run dev

# Output should show:
# ➜  Local:   http://localhost:5173/
# ➜  press h to show help

# Open browser to http://localhost:5173
```

### Step 5: Verify Setup

- [ ] App loads in browser
- [ ] No console errors
- [ ] Chat interface is visible
- [ ] API calls work (check Network tab)

---

## Environment Variables

### .env File Location

```
cse-ai-chat-mentor/
├── .env          ← Create this file here
├── .env.example  ← Template (don't edit)
├── package.json
└── vite.config.js
```

### Required Variables

```env
# REQUIRED: Gemini API Key
# Get from: https://aistudio.google.com/
VITE_GEMINI_API_KEY=your_actual_api_key_here
```

### Optional Variables

```env
# OPTIONAL: Specify Gemini model
# Default: gemini-2.0-flash
# Options: gemini-pro, gemini-2.0-flash, etc.
VITE_GEMINI_MODEL=gemini-2.0-flash
```

### Example .env File

```env
# Development Environment
VITE_GEMINI_API_KEY=AIzaSyD0zDiZaZ1_example_key_12345678
VITE_GEMINI_MODEL=gemini-2.0-flash
```

### Accessing Env Variables in Code

```javascript
// Reading environment variables in React
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const model = import.meta.env.VITE_GEMINI_MODEL;

// In Vite, only variables prefixed with VITE_ are exposed to client
// Other variables are only available on server
```

### Security Best Practices

✅ **Do**:
- Keep .env file out of git (.gitignore includes it)
- Use different keys for dev and production
- Rotate keys regularly
- Never commit .env to repository

❌ **Don't**:
- Hardcode API keys in code
- Share .env file with others
- Use production keys in development
- Upload .env to GitHub

---

## IDE Setup

### VS Code (Recommended)

#### 1. Install Extensions

```
Extensions → Search and install:
- ES7+ React/Redux/React-Native snippets
- ESLint
- Prettier - Code formatter
- Vite
- Thunder Client or REST Client (for API testing)
```

#### 2. Configure Settings

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "[javascript]": {
    "editor.formatOnSave": true,
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[jsx]": {
    "editor.formatOnSave": true,
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "files.exclude": {
    "**/node_modules": true,
    "**/dist": true,
    "**/.vite": true
  }
}
```

#### 3. Launch Configuration

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "chrome",
      "request": "launch",
      "name": "Launch Chrome",
      "url": "http://localhost:5173",
      "webRoot": "${workspaceFolder}",
      "runtimeExecutable": "chrome"
    }
  ]
}
```

### Other IDEs

#### WebStorm
- No special setup needed
- Built-in support for React, Vite, and ESLint
- Right-click project: Run 'dev'

#### Vim/Neovim
- Use ESLint and Prettier plugins
- Configure with language server

---

## Gemini API Setup

### Step 1: Get API Key

1. Visit [Google AI Studio](https://aistudio.google.com/)
2. Click "Get API Key"
3. Create new project or select existing
4. Copy API key
5. Paste in .env file

### Step 2: Verify API Key

```bash
# Test API key in browser console
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
console.log('API Key loaded:', !!apiKey);
```

### Step 3: Check Quota

1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Go to APIs & Services → Gemini API
3. Check:
   - Daily quota usage
   - Remaining requests
   - Rate limits

### API Limits

```
Free Tier:
- Requests per minute: 60
- Requests per day: 1,500
- Tokens per minute: 90,000

Paid Tier:
- Based on usage
- Pay as you go
- Higher limits available
```

### Troubleshooting API

```javascript
// Check if API key is loaded
if (!import.meta.env.VITE_GEMINI_API_KEY) {
  console.error('API key not configured');
}

// Test API connection
fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-goog-api-key': import.meta.env.VITE_GEMINI_API_KEY
  },
  body: JSON.stringify({
    contents: [{role: 'user', parts: [{text: 'test'}]}]
  })
})
.then(r => r.json())
.then(d => console.log('API works:', !!d.candidates))
.catch(e => console.error('API error:', e));
```

---

## Browser Setup

### Supported Browsers

| Browser | Voice Input | Voice Output | Support |
|---------|------------|-------------|---------|
| Chrome | ✅ Full | ✅ Full | ✅ Recommended |
| Edge | ✅ Full | ✅ Full | ✅ Recommended |
| Safari | ✅ Limited | ✅ Full | ✅ Supported |
| Firefox | ❌ No | ✅ Full | ⚠️ Partial |
| Opera | ✅ Full | ✅ Full | ✅ Works |

### Enable Microphone Access

#### Chrome/Edge
1. Visit app URL
2. Browser asks for microphone permission
3. Click "Allow"
4. Microphone icon in address bar shows permission status

#### Safari
1. System Preferences → Security & Privacy → Microphone
2. Add browser to allowed apps
3. Visit app URL
4. Safari asks for permission on first use

#### Firefox
1. Visit app URL
2. If voice not working, check:
   - Settings → Privacy → Permissions → Microphone
   - Add site to allowed list

### Clear Browser Storage

```javascript
// In browser console:
// Clear LocalStorage
localStorage.clear();

// Clear specific keys
localStorage.removeItem('aichat_session');
localStorage.removeItem('aichat_language');
localStorage.removeItem('aichat_voice_enabled');

// Reload page
location.reload();
```

---

## Production Setup

### Build Optimization

```bash
# Create production build
npm run build

# Check build size
ls -lh dist/

# Preview production build
npm run preview
```

### Environment Variables (Production)

```env
VITE_GEMINI_API_KEY=your_production_api_key
VITE_GEMINI_MODEL=gemini-2.0-flash
```

### Deployment Checklist

```
Pre-deployment:
- [ ] Run npm run lint
- [ ] Run npm run test
- [ ] Run npm run build
- [ ] Test preview: npm run preview
- [ ] Update README.md
- [ ] Update CHANGELOG.md
- [ ] Tag version: git tag v1.0.0

During deployment:
- [ ] Set environment variables in hosting
- [ ] Deploy dist/ folder
- [ ] Verify app loads
- [ ] Test chat functionality
- [ ] Test voice features
- [ ] Monitor error logs

Post-deployment:
- [ ] Verify analytics
- [ ] Check performance
- [ ] Monitor API usage
- [ ] Keep backups
```

### Hosting Options

#### Vercel (Recommended)

```bash
npm i -g vercel
vercel
# Deployment automatic on git push
```

#### Netlify

```bash
npm run build
# Upload dist/ to netlify.com
```

#### GitHub Pages

```bash
# Update vite.config.js
export default {
  base: '/repository-name/',
  // ...
}

npm run build
# Upload dist/ to gh-pages branch
```

---

## Docker Setup

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy project
COPY . .

# Build for production
RUN npm run build

# Serve with static server
RUN npm install -g serve

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]
```

### .dockerignore

```
node_modules
npm-debug.log
dist
.git
.gitignore
.env.local
.DS_Store
```

### Build and Run Docker Image

```bash
# Build image
docker build -t cse-ai-chat-mentor .

# Run container
docker run -e VITE_GEMINI_API_KEY=your_key -p 3000:3000 cse-ai-chat-mentor

# Visit http://localhost:3000
```

### Docker Compose (Optional)

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - VITE_GEMINI_API_KEY=${VITE_GEMINI_API_KEY}
    restart: unless-stopped
```

---

## Troubleshooting Setup

### "Module not found" error

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Clear npm cache
npm cache clean --force
npm install
```

### "VITE_GEMINI_API_KEY is undefined"

1. Ensure .env file exists in project root
2. Restart dev server: `npm run dev`
3. Check .env has correct key name

### Port 5173 already in use

```bash
# Kill process on port
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# macOS/Linux:
lsof -ti:5173 | xargs kill -9

# Or use different port:
npm run dev -- --port 3000
```

### Microphone permission denied

1. Check browser settings
2. Remove site from blocked list
3. Grant microphone permission
4. Reload page

---

## Next Steps

1. ✅ Complete setup
2. 📖 Read [DEVELOPMENT.md](./DEVELOPMENT.md)
3. 🚀 Check [README_ENHANCED.md](./README_ENHANCED.md)
4. 🤝 Review [CONTRIBUTING.md](./CONTRIBUTING.md)
5. 📋 See [ARCHITECTURE.md](./ARCHITECTURE.md)

---

For questions or issues, check [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) or open an issue on GitHub.

