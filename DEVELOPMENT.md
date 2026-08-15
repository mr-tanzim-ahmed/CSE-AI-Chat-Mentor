# Development Guide for CSE AI Chat Mentor

This guide covers development workflow, architecture decisions, and best practices for working on CSE AI Chat Mentor.

## Table of Contents

1. [Project Structure](#project-structure)
2. [Development Workflow](#development-workflow)
3. [Code Organization](#code-organization)
4. [Adding Features](#adding-features)
5. [Component Development](#component-development)
6. [Hook Development](#hook-development)
7. [Service Integration](#service-integration)
8. [Testing Strategy](#testing-strategy)
9. [Performance Optimization](#performance-optimization)
10. [Debugging](#debugging)
11. [Deployment](#deployment)

---

## Project Structure

### Layered Architecture

```
Presentation Layer
    ↓ (uses)
Logic Layer
    ↓ (uses)
Service Layer
    ↓ (uses)
Storage/API Layer
```

### Folder Organization

**By Feature** (Recommended for scaling):
```
features/
├── chat/
│   ├── components/      # UI components
│   ├── hooks/           # Feature logic
│   ├── utils/           # Feature helpers
│   ├── constants.js
│   └── ChatBot.jsx      # Feature root
└── [future features...]
```

**Shared Across Features**:
```
hooks/          # Cross-feature logic
services/       # External APIs
lib/            # Configuration
shared/         # Utilities
```

---

## Development Workflow

### Daily Development

```bash
# 1. Start development server
npm run dev

# 2. Make code changes
# (Server automatically hot-reloads)

# 3. Check code quality before committing
npm run lint

# 4. Run tests
npm run test

# 5. Commit changes
git add .
git commit -m "feat: your feature"
```

### Before Pushing

```bash
# 1. Ensure all checks pass
npm run lint
npm run test

# 2. Verify build succeeds
npm run build

# 3. Test production build locally
npm run preview

# 4. Push to your branch
git push origin feature/your-feature
```

---

## Code Organization

### Import Organization

```javascript
// 1. React and external libraries
import React, { useState, useEffect } from 'react';
import { useCallback } from 'react';

// 2. External packages
import { Button } from 'ui-library';
import { ArrowRight } from 'lucide-react';

// 3. Internal modules (by layer)
// - Services first
import { generateChatReply } from '@/services/geminiService';
// - Hooks next
import { useChatSession } from './hooks/useChatSession';
// - Components last
import { ChatComposer } from './components/ChatComposer';

// 4. Styles
import './ChatBot.css';
```

### File Naming

```
// Components (PascalCase + .jsx)
ChatBot.jsx
ChatComposer.jsx
ChatMessageList.jsx

// Hooks (camelCase + .js, usePrefixed)
useChatSession.js
useSpeechRecognition.js
useTextToSpeech.js

// Services (camelCase + .js)
geminiService.js

// Utilities (camelCase + .js)
storage.js
language.js

// Constants (camelCase or UPPER_CASE + .js)
constants.js
chatConfig.js
```

---

## Adding Features

### Feature Checklist

- [ ] Create feature folder in `src/features/{featureName}/`
- [ ] Create `components/`, `hooks/`, `utils/` subfolders
- [ ] Create main component: `src/features/{featureName}/{FeatureName}.jsx`
- [ ] Create `constants.js` with feature constants
- [ ] Add custom hooks for feature logic
- [ ] Create unit tests
- [ ] Update documentation
- [ ] Add to README.md if major feature

### Feature Development Steps

1. **Create Folder Structure**
```bash
mkdir -p src/features/newfeature/{components,hooks,utils}
touch src/features/newfeature/{newfeature.jsx,constants.js}
```

2. **Add Constants**
```javascript
// src/features/newfeature/constants.js
export const FEATURE_NAME = 'new-feature';
export const DEFAULT_SETTING = 'value';
```

3. **Create Hooks**
```javascript
// src/features/newfeature/hooks/useFeature.js
export function useFeature() {
  const [state, setState] = useState(null);
  return { state, setState };
}
```

4. **Create Components**
```javascript
// src/features/newfeature/components/FeatureComponent.jsx
export function FeatureComponent({ prop }) {
  return <div>Component</div>;
}
```

5. **Create Main Component**
```javascript
// src/features/newfeature/NewFeature.jsx
import { useFeature } from './hooks/useFeature';
import { FeatureComponent } from './components/FeatureComponent';

export default function NewFeature() {
  const { state, setState } = useFeature();
  return <FeatureComponent />;
}
```

6. **Add Tests**
```javascript
// src/features/newfeature/newfeature.test.js
describe('NewFeature', () => {
  test('renders correctly', () => {
    // test implementation
  });
});
```

---

## Component Development

### Component Best Practices

```javascript
/**
 * Brief component description
 */
export function ComponentName({ 
  propName,          // Describe prop
  onEvent,           // Event handlers start with 'on'
  isVisible = true   // Defaults listed
}) {
  // State first
  const [state, setState] = useState(null);
  
  // Effects next (organized by dependency)
  useEffect(() => {
    // Effect logic
  }, []);
  
  // Event handlers
  const handleClick = useCallback(() => {
    // Handler logic
  }, []);
  
  // Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
}

// Prop types for validation
ComponentName.propTypes = {
  propName: PropTypes.string,
  onEvent: PropTypes.func,
  isVisible: PropTypes.bool
};
```

### Component Guidelines

✅ **Do**:
- Keep components small and focused
- Use descriptive prop names
- Memoize callbacks with `useCallback`
- Handle loading/error states
- Add accessibility attributes

❌ **Avoid**:
- Complex nested JSX
- Prop drilling (pass through many levels)
- Side effects in render
- Storing data in component state if better in custom hook

---

## Hook Development

### Custom Hook Structure

```javascript
/**
 * Brief hook description
 * 
 * @returns {Object} Hook return value
 */
export function useCustomHook(config = {}) {
  // Initialize state
  const [state, setState] = useState(config.initialValue);
  
  // Effect for setup/cleanup
  useEffect(() => {
    const handleEvent = () => { /* ... */ };
    window.addEventListener('event', handleEvent);
    
    return () => {
      window.removeEventListener('event', handleEvent);
    };
  }, []);
  
  // Memoized callbacks
  const handleAction = useCallback(() => {
    setState(prev => prev + 1);
  }, []);
  
  // Return interface
  return {
    state,
    handleAction,
    loading: state.loading,
    error: state.error
  };
}
```

### Hook Guidelines

✅ **Do**:
- Extract logic into custom hooks
- Use `useCallback` for event handlers
- Use `useMemo` for expensive computations
- Handle errors gracefully
- Document with JSDoc

❌ **Avoid**:
- Hooks that depend on too many props
- Complex interdependent state
- Side effects in render phase
- Creating new objects in return

---

## Service Integration

### Adding API Service

```javascript
// src/services/newService.js

/**
 * New service module for external API integration
 * Implements the Service Layer pattern
 */

/**
 * Fetch data from external API
 * 
 * @async
 * @param {string} query - Search query
 * @returns {Promise<Object>} API response
 * @throws {Error} If API call fails
 */
export async function fetchData(query) {
  try {
    const response = await fetch(`/api/endpoint?q=${query}`);
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Service error:', error);
    throw new Error(`Failed to fetch data: ${error.message}`);
  }
}
```

### Using Services in Components

```javascript
// src/features/feature/Feature.jsx
import { fetchData } from '@/services/newService';

export default function Feature() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const result = await fetchData('query');
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  return <div>{data && data.title}</div>;
}
```

---

## Testing Strategy

### Test Structure

```
src/
├── features/
│   └── chat/
│       ├── ChatBot.jsx
│       ├── ChatBot.test.js          # Component tests
│       ├── hooks/
│       │   ├── useChatSession.js
│       │   └── useChatSession.test.js # Hook tests
│       └── utils/
│           ├── language.js
│           └── language.test.js      # Utility tests
├── services/
│   ├── geminiService.js
│   └── geminiService.test.js         # Service tests
└── lib/
    ├── chatConfig.js
    └── chatConfig.test.js             # Config tests
```

### Writing Tests

```javascript
// Example: Hook test
import { renderHook, act } from '@testing-library/react';
import { useCustomHook } from './useCustomHook';

describe('useCustomHook', () => {
  it('should initialize with default value', () => {
    const { result } = renderHook(() => useCustomHook());
    expect(result.current.state).toEqual('default');
  });
  
  it('should update state on action', () => {
    const { result } = renderHook(() => useCustomHook());
    
    act(() => {
      result.current.handleAction();
    });
    
    expect(result.current.state).toEqual('updated');
  });
});

// Example: Service test
import { fetchData } from './newService';

describe('newService', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });
  
  it('should return data on success', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ data: 'test' })
    });
    
    const result = await fetchData('query');
    expect(result.data).toBe('test');
  });
});
```

### Running Tests

```bash
# Run all tests
npm run test

# Run specific file
npm run test -- useCustomHook

# Watch mode
npm run test -- --watch

# Coverage report
npm run test -- --coverage
```

---

## Performance Optimization

### Common Optimizations

1. **Memoize Components**
```javascript
import { memo } from 'react';

const OptimizedComponent = memo(function Component({ prop }) {
  return <div>{prop}</div>;
});
```

2. **Memoize Values**
```javascript
const expensiveValue = useMemo(() => {
  return computeExpensiveValue(data);
}, [data]);
```

3. **Memoize Callbacks**
```javascript
const handleClick = useCallback(() => {
  doSomething(dep);
}, [dep]);
```

4. **Code Splitting**
```javascript
const ChatBot = lazy(() => import('./features/chat/ChatBot'));
```

### Performance Monitoring

```bash
# Build analysis
npm run build

# Preview production build
npm run preview

# Check bundle size
npm ls
```

---

## Debugging

### Dev Tools

```javascript
// Console logging
console.log('value:', value);
console.error('Error:', error);
console.table(arrayOfObjects);

// Debugger statement
debugger; // Pauses on breakpoint

// React DevTools
// Install Chrome extension: React Developer Tools

// Network debugging
// DevTools → Network tab → Check API calls
```

### Common Issues

**Issue**: Changes not reflecting
- Clear browser cache
- Hard refresh (Ctrl+Shift+R)
- Restart dev server

**Issue**: API not working
- Check .env file
- Verify API key in network tab
- Check browser console for errors

**Issue**: State not updating
- Ensure immutability in state updates
- Check useEffect dependencies
- Use `useCallback` for event handlers

---

## Deployment

### Build for Production

```bash
npm run build
# Creates optimized dist/ folder
# Size: ~200KB gzipped
```

### Deploy to Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Production deployment
vercel --prod
```

### Deploy to Netlify

```bash
npm run build
# Upload dist/ folder to netlify.com
# Or use Netlify CLI:
npm i -g netlify-cli
netlify deploy --prod --dir dist
```

### Environment Variables in Production

```
VITE_GEMINI_API_KEY=your_production_key
VITE_GEMINI_MODEL=gemini-2.0-flash
```

### Pre-Deployment Checklist

- [ ] All tests pass: `npm run test`
- [ ] Linting passes: `npm run lint`
- [ ] Build succeeds: `npm run build`
- [ ] Preview works: `npm run preview`
- [ ] Environment variables set
- [ ] README.md updated
- [ ] Changelog updated
- [ ] Version bumped (if releasing)

---

## Release Process

### Version Bumping

```bash
# Patch (1.0.0 → 1.0.1)
npm version patch

# Minor (1.0.0 → 1.1.0)
npm version minor

# Major (1.0.0 → 2.0.0)
npm version major
```

### Creating Release

1. Update `CHANGELOG.md`
2. Bump version in `package.json`
3. Tag commit: `git tag v1.0.0`
4. Push with tags: `git push --tags`
5. Create GitHub release with changelog

---

## Resources

- [React Docs](https://react.dev)
- [Vite Guide](https://vitejs.dev)
- [JavaScript Guidelines](https://google.github.io/styleguide/javascriptguide.html)
- [Testing Library](https://testing-library.com)
- [Gemini API Docs](https://ai.google.dev)

---

Happy coding! 🚀

