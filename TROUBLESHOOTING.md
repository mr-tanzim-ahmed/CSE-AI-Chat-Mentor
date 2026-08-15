# Troubleshooting Guide

Common issues and their solutions for CSE AI Chat Mentor.

## Table of Contents

1. [Setup Issues](#setup-issues)
2. [Development Server Issues](#development-server-issues)
3. [API & Connectivity Issues](#api--connectivity-issues)
4. [Voice Features Issues](#voice-features-issues)
5. [Chat Functionality Issues](#chat-functionality-issues)
6. [Deployment Issues](#deployment-issues)
7. [Browser Issues](#browser-issues)
8. [Performance Issues](#performance-issues)
9. [Getting Help](#getting-help)

---

## Setup Issues

### npm install fails

**Problem**: Installation fails with error messages

**Solutions**:

```bash
# 1. Clear npm cache
npm cache clean --force

# 2. Delete node_modules and lock file
rm -rf node_modules package-lock.json
npm install

# 3. Use npm ci (recommended for exact versions)
npm ci

# 4. Try different npm registry
npm config set registry https://registry.npmjs.org/
npm install

# 5. Update npm and Node
npm install -g npm@latest
node --version  # Update from nodejs.org if too old
```

### Node version too old

**Problem**: `npm ERR! engine unsupported: The "engines" field specified the version...`

**Solution**: Install Node 18+
```bash
# Download from https://nodejs.org
# Or use Node Version Manager:

# nvm (macOS/Linux)
nvm install 18
nvm use 18

# Windows Terminal (with Chocolatey)
choco install nodejs
```

### .env file issues

**Problem**: Environment variables not recognized

**Solution**:

```bash
# 1. Ensure .env exists in project root (not in src/)
ls -la .env  # On Windows: dir .env

# 2. Check format - no spaces around =
# CORRECT:
VITE_GEMINI_API_KEY=sk-abc123

# INCORRECT:
VITE_GEMINI_API_KEY = sk-abc123
VITE_GEMINI_API_KEY= sk-abc123

# 3. Restart dev server after editing .env
# Ctrl+C to stop, then:
npm run dev

# 4. Verify loading in browser console
console.log(import.meta.env.VITE_GEMINI_API_KEY)
```

### Permission denied errors

**Problem**: Windows permission error during installation

**Solution**:

```bash
# Run as Administrator (Windows)
# Right-click Terminal → Run as administrator
# Then run: npm install

# Or use alternative:
npm install --no-save --force
```

---

## Development Server Issues

### Port already in use

**Problem**: `Error: listen EADDRINUSE :::5173`

**Solution**:

```bash
# Option 1: Kill process using the port
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# macOS/Linux:
lsof -ti:5173 | xargs kill -9

# Option 2: Use different port
npm run dev -- --port 3000

# Option 3: Restart computer
```

### Hot Module Replacement (HMR) not working

**Problem**: Changes aren't reflected without full refresh

**Solution**:

```bash
# 1. Hard refresh browser
Ctrl+Shift+R (Windows/Linux)
Cmd+Shift+R (macOS)

# 2. Check .env file exists and is valid

# 3. Restart dev server
# Ctrl+C to stop
npm run dev

# 4. Clear browser cache
# DevTools → Application → Cache → Clear
```

### CORS errors

**Problem**: `Access to XMLHttpRequest blocked by CORS policy`

**Solution**:

```javascript
// Not needed for this app (uses Gemini API which handles CORS)
// If adding new API that has CORS issues:

// 1. Ensure API allows requests from localhost:5173
// 2. Use CORS proxy (last resort):
const proxy = 'https://cors-anywhere.herokuapp.com/';
const url = proxy + originalUrl;

// 3. Ask API provider for CORS configuration
```

### Memory/Performance issues

**Problem**: Dev server is slow or crashes

**Solution**:

```bash
# 1. Increase Node memory
NODE_OPTIONS=--max-old-space-size=4096 npm run dev

# 2. Restart dev server and computer

# 3. Close other applications
```

---

## API & Connectivity Issues

### API key errors

**Problem**: `Missing Gemini API key. Add VITE_GEMINI_API_KEY to .env`

**Solutions**:

```bash
# 1. Get API key from https://aistudio.google.com/

# 2. Add to .env file
echo "VITE_GEMINI_API_KEY=your_key_here" >> .env

# 3. Verify .env contents
cat .env

# 4. Restart dev server
npm run dev

# 5. Test in browser console
console.log(import.meta.env.VITE_GEMINI_API_KEY)
```

### API quota exceeded

**Problem**: `Error: Request failed with status 429` (Too Many Requests)

**Solutions**:

```
1. Check quota at: https://console.cloud.google.com/
   - APIs & Services → Quotas
   - Check Generative Language API

2. Wait for quota to reset (typically hourly or daily)

3. Upgrade to paid plan for higher limits

4. Reduce request frequency in app:
   - Don't send duplicate requests
   - Implement request debouncing
   - Cache responses where possible
```

### API blocked responses

**Problem**: `The response was blocked (SAFETY)` or `(POLICY)`

**Solutions**:

```
1. Gemini filters content for safety
   - Rephrase your question
   - Ask more specific technical question
   - Avoid sensitive topics

2. Example:
   ❌ "Tell me how to hack into systems"
   ✅ "Explain buffer overflow vulnerabilities in C"

3. Check Gemini's safety guidelines:
   https://ai.google.dev/docs/safety_guidance
```

### Network timeout

**Problem**: `Fetch failed` or request hangs for 30+ seconds

**Solutions**:

```bash
# 1. Check internet connection
ping google.com

# 2. Check Gemini API status
# Visit: https://status.cloud.google.com/

# 3. Increase timeout in code (if applicable)

# 4. Try again after few seconds

# 5. Check browser console for network errors
# DevTools → Network → Look for failed requests
```

### CORS policy error for Gemini API

**Problem**: CORS error from https://generativelanguage.googleapis.com

**Solution**:

```
This shouldn't happen with this app because:
1. Requests go through browser's native Fetch API
2. Gemini API is configured to accept browser requests
3. API key in header is recognized

If still occurring:
1. Verify API key is valid
2. Check network in DevTools
3. Look for "X-goog-api-key" header in request
```

---

## Voice Features Issues

### Microphone not working

**Problem**: Voice input button doesn't activate mic

**Solutions**:

1. **Check browser support**
   ```javascript
   // Test in console
   const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
   console.log(SpeechRecognition ? 'Supported' : 'Not supported');
   ```
   - Chrome, Edge, Safari: ✅ Supported
   - Firefox: ❌ Not supported

2. **Check permissions**
   - Chrome: Settings → Privacy → Permissions → Microphone
   - Safari: System Preferences → Security & Privacy → Microphone
   - Edge: Settings → Privacy → Permissions → Microphone

3. **Test microphone**
   ```bash
   # macOS: System Preferences → Sound → Input
   # Windows: Settings → Sound → Input devices
   # Linux: pavucontrol or alsamixer
   ```

4. **Grant permission**
   - Allow microphone access when browser asks
   - Check address bar for permission icon

5. **Restart browser**
   - Close all tabs
   - Reopen app

### "Voice input is not supported in this browser"

**Problem**: Error message when clicking mic button

**Solution**: This is Firefox or old browser

```
Supported browsers:
- Chrome 25+
- Edge 79+
- Safari 14.1+
- Opera 27+

Firefox doesn't support Web Speech API for input
Use text input instead
```

### Speech recognition not starting

**Problem**: Microphone button doesn't respond

**Solutions**:

```
1. Check voice input is enabled
   - Click volume icon in header to enable

2. Check microphone is not in use by other app
   - Close Zoom, Teams, Discord, etc.

3. Check audio input device
   - DevTools → Sensors tab
   - Check microphone input shows sound waves

4. Reload page
   - Ctrl+R (Windows/Linux)
   - Cmd+R (macOS)

5. Check browser permissions
   - Remove site from blocked list
   - Grant permission again
```

### Speaker/audio output not working

**Problem**: "Read answer" button doesn't produce sound

**Solutions**:

```
1. Check browser support
   - All major browsers support Web Speech Synthesis
   - Check speaker is connected

2. Check system volume
   - Increase system volume
   - Unmute audio output device

3. Check browser volume
   - Some browsers have per-tab audio settings
   - Check tab isn't muted

4. Test audio in console
   const utterance = new SpeechSynthesisUtterance('hello');
   window.speechSynthesis.speak(utterance);

5. Restart browser
   - Close and reopen
```

### Voice recognition language not changing

**Problem**: Still recognizing in English despite selecting Bengali

**Solutions**:

```
1. Close and reopen app
   - Settings may not update immediately

2. Clear browser cache
   - DevTools → Application → Clear All

3. Check language dropdown
   - Select Bengali (বাংলা)
   - It should update to bn-BD

4. Reload page
   - Ctrl+F5 to hard refresh
```

---

## Chat Functionality Issues

### Messages not sending

**Problem**: Send button doesn't work or message disappears

**Solutions**:

```
1. Check text isn't empty
   - Type message first
   - Remove leading/trailing spaces

2. Check not already loading
   - Wait for previous response to complete
   - Look for loading indicator

3. Check API key is configured
   - See "API key errors" section above

4. Check network connection
   - Browser DevTools → Network tab
   - Should see request to generativelanguage.googleapis.com

5. Reload page if stuck
```

### No response from AI

**Problem**: Message sent but no AI response

**Solutions**:

```
1. Wait longer (5-10 seconds)
   - API sometimes takes time

2. Check browser console for errors
   - F12 or Ctrl+Shift+I to open DevTools
   - Look for red error messages
   - Screenshot and share error

3. Check network request
   - DevTools → Network tab
   - Look for request to Gemini API
   - Check response status (should be 200 OK)

4. Check API quota
   - Visit: https://console.cloud.google.com/
   - Look for API usage

5. Try again after few seconds
```

### Error message instead of response

**Problem**: "⚠️ I hit an issue while answering..."

**Solutions**:

```
1. Read the error message carefully
   - It often explains what went wrong

2. Check your question
   - May contain blocked content
   - Try rephrasing more technically

3. Check API is working
   - Try simple question like "What is recursion?"
   - If that works, your question triggered safety filter

4. Check API key and quota
   - See "API key errors" above

5. Report to maintainers if error is unclear
   - Share screenshot of error
   - Include question that caused error
```

### Chat history not saving

**Problem**: Messages disappear after refresh

**Solutions**:

```
1. Check browser LocalStorage is enabled
   - Most browsers: Settings → Privacy → Site Data
   - Enable storage for this site

2. Check LocalStorage isn't full
   - DevTools → Application → Local Storage
   - May need to clear some data

3. Check browser's private mode
   - LocalStorage doesn't persist in private mode
   - Use normal browsing mode

4. Clear and start fresh
   - Right-click → "Clear all messages" button
   - Start new conversation

5. Check browser hasn't blocked storage
   - Some privacy extensions block LocalStorage
   - Disable extensions and try again
```

### Old messages appearing

**Problem**: Previous chat history showing instead of new session

**Solution**:

```
Click "Clear chat history" button in header
- Resets to welcome message
- Removes all stored messages
```

---

## Deployment Issues

### Build fails

**Problem**: `npm run build` returns errors

**Solutions**:

```bash
# 1. Check code for errors
npm run lint

# 2. Run tests
npm run test

# 3. Clear cache and rebuild
rm -rf dist node_modules
npm install
npm run build

# 4. Check file sizes
ls -lh dist/

# 5. Preview build locally
npm run preview
```

### Deploy to Vercel fails

**Problem**: Deployment error on Vercel

**Solutions**:

```
1. Check build logs in Vercel dashboard
   - Settings → Deployments → See error details

2. Add environment variables
   - Settings → Environment Variables
   - Add: VITE_GEMINI_API_KEY

3. Ensure .gitignore has .env
   - Don't commit .env to GitHub

4. Check Node version
   - Vercel Project Settings → Node version 18+

5. Try local build first
   - npm run build
   - If fails locally, fix first
```

### Deploy to Netlify fails

**Problem**: Netlify deployment error

**Solutions**:

```
1. Upload dist/ folder correctly
   - Don't upload entire project
   - Only upload contents of dist/

2. Set environment variables
   - Site Settings → Build & Deploy → Environment
   - Add: VITE_GEMINI_API_KEY

3. Ensure _redirects file (for SPA)
   Create: netlify.toml
   ```toml
   [[redirects]]
   from = "/*"
   to = "/index.html"
   status = 200
   ```

4. Build locally first
   - npm run build
   - Test with: npm run preview
```

### Deployed app shows blank page

**Problem**: https://mysite.com loads but shows nothing

**Solutions**:

```
1. Check console errors
   - Open DevTools → Console tab
   - Look for any error messages

2. Check base path (if on subdirectory)
   - vite.config.js should have base: '/'
   - Or base: '/subdirectory' if nested

3. Check environment variables set
   - VITE_GEMINI_API_KEY must be set in hosting

4. Hard refresh page
   - Ctrl+Shift+R (Windows/Linux)
   - Cmd+Shift+R (macOS)
   - Or clear cache

5. Check build artifacts
   - Ensure dist/ folder was deployed
   - Check file listing at hosting provider
```

---

## Browser Issues

### App not loading at all

**Problem**: Blank page or "Cannot GET /"

**Solutions**:

```
1. Hard refresh page
   Ctrl+Shift+R (Windows/Linux)
   Cmd+Shift+R (macOS)

2. Clear cache
   Settings → Privacy → Clear browsing data
   Check: Cookies, Cache, All time

3. Try different browser
   - Switch from Chrome to Edge
   - Or use Firefox

4. Check server is running
   - Should see http://localhost:5173
   - Run: npm run dev

5. Check .env file
   - Should exist in project root
   - Should have VITE_GEMINI_API_KEY
```

### Styling looks broken

**Problem**: CSS not loading, layout is messed up

**Solutions**:

```
1. Hard refresh to clear cache
   Ctrl+Shift+R

2. Check CSS files loaded
   DevTools → Network tab
   Look for .css files, should show 200 status

3. Restart dev server
   Ctrl+C to stop
   npm run dev

4. Check for TypeScript/build errors
   Check terminal where npm run dev runs
```

### "Module not found" errors

**Problem**: Console error: Cannot find module...

**Solutions**:

```
1. Check file exists
   - Verify path is correct
   - Case sensitive on Linux/macOS

2. Restart dev server
   npm run dev

3. Clear cache
   rm -rf node_modules
   npm install

4. Check import path
   // Correct:
   import { useChatSession } from './hooks/useChatSession';
   
   // Wrong:
   import { useChatSession } from './hooks/usechat'; // wrong case
   import { useChatSession } from './Hooks/useChatSession'; // wrong path
```

---

## Performance Issues

### App is slow

**Problem**: Sluggish interface, slow responses

**Solutions**:

```
1. Check console for errors
   - May be causing excessive re-renders

2. Monitor API response times
   - DevTools → Network tab
   - Check Gemini API requests
   - Should be 2-5 seconds

3. Check memory usage
   - DevTools → Performance tab
   - Look for memory leaks

4. Reduce number of messages shown
   - Clear chat history occasionally
   - Fewer DOM elements = faster rendering

5. Restart browser
   - Sometimes memory leaks accumulate
```

### High CPU usage

**Problem**: CPU spike, fan running loud

**Solutions**:

```
1. Stop dev server
   Ctrl+C

2. Check for infinite loops in code
   - Review recent changes
   - Look for useEffect without dependencies

3. Restart dev server
   npm run dev

4. Close other browser tabs
   - Reduces overall browser memory usage

5. Disable browser extensions
   - They can cause performance issues
```

---

## Getting Help

### Before Asking for Help

1. ✅ Check this guide
2. ✅ Read error messages carefully
3. ✅ Check browser console (F12)
4. ✅ Check Network tab for API errors
5. ✅ Try hard refresh (Ctrl+Shift+R)
6. ✅ Restart dev server
7. ✅ Restart browser

### Where to Get Help

**GitHub Issues**:
- [Open issue](https://github.com/yourusername/cse-ai-chat-mentor/issues)
- Describe problem clearly
- Include:
  - Error message
  - Browser and OS
  - Steps to reproduce
  - Screenshots if helpful

**GitHub Discussions**:
- Ask questions
- Share ideas
- Get help from community

**Email Support**:
- support@example.com

### How to Report Issues

**Good issue report**:
```markdown
## Problem
Chat responses not working

## Environment
- Browser: Chrome 120
- OS: Windows 11
- Node: 18.19.0

## Steps to Reproduce
1. Start dev server: npm run dev
2. Type message: "Explain recursion"
3. Click Send
4. See error message

## Error Message
"⚠️ I hit an issue while answering. Request failed with status 401"

## Screenshots
[Attach screenshot of error]
```

**Bad issue report**:
```markdown
It doesn't work
Help!
```

### Information Helpful for Debugging

- 🖥️ Operating System (Windows 11, macOS 13, etc.)
- 🌐 Browser (Chrome, Safari, Edge) and version
- 📦 Node.js and npm versions
- 📋 Error messages (complete text)
- 🖼️ Screenshots of problem
- 📝 Steps to reproduce
- 🔗 Link to code if applicable
- 📊 Browser console errors (F12)

---

## Quick Reference

| Issue | Quick Fix |
|-------|-----------|
| npm install fails | `npm cache clean --force && npm install` |
| Port 5173 in use | `npm run dev -- --port 3000` |
| .env not working | Restart dev server: `npm run dev` |
| Mic not working | Select Chrome/Edge, check permissions |
| No API response | Check .env, API key, console errors |
| Messages not saving | Enable LocalStorage in browser |
| Build fails | `npm run lint` then `npm run build` |
| Deploy fails | Check environment variables in hosting |
| App blank | Hard refresh: Ctrl+Shift+R |
| Styles broken | Clear cache, restart dev server |

---

For more help, visit the [documentation](./README_ENHANCED.md) or [open an issue](https://github.com/yourusername/cse-ai-chat-mentor/issues).

Happy coding! 🚀

