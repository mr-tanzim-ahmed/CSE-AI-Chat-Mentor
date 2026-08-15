# Contributing to CSE AI Chat Mentor

Thank you for considering contributing to CSE AI Chat Mentor! This document provides guidelines and instructions for contributing.

## Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [Development Setup](#development-setup)
4. [Making Changes](#making-changes)
5. [Commit Guidelines](#commit-guidelines)
6. [Pull Request Process](#pull-request-process)
7. [Coding Standards](#coding-standards)
8. [Testing](#testing)
9. [Documentation](#documentation)
10. [Reporting Bugs](#reporting-bugs)
11. [Feature Requests](#feature-requests)

---

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inspiring community for all. We value contributions from everyone and ensure a respectful environment.

### Our Standards

- **Be Respectful**: Treat all contributors with respect
- **Be Inclusive**: Welcome people of all backgrounds and experience levels
- **Be Professional**: Use professional language and maintain positive communications
- **Be Collaborative**: Work together and value diverse perspectives

### Enforcement

Violations of the code of conduct should be reported to the project maintainers.

---

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm 9 or higher
- Git
- A text editor (VS Code recommended)
- Basic knowledge of React and JavaScript

### Fork & Clone

```bash
# 1. Fork the repository on GitHub
# Visit: https://github.com/yourusername/cse-ai-chat-mentor

# 2. Clone your fork
git clone https://github.com/YOUR_USERNAME/cse-ai-chat-mentor.git
cd cse-ai-chat-mentor

# 3. Add upstream remote
git remote add upstream https://github.com/yourusername/cse-ai-chat-mentor.git

# 4. Keep your fork in sync
git fetch upstream
git merge upstream/main
```

---

## Development Setup

### Install Dependencies

```bash
npm install
```

### Set Up Environment

```bash
# Copy example environment file
cp .env.example .env

# Add your Gemini API key
# Edit .env and add: VITE_GEMINI_API_KEY=your_key_here
```

### Start Development Server

```bash
npm run dev
# Opens http://localhost:5173
```

### Run Linter

```bash
npm run lint
# Checks code style and quality
```

### Run Tests

```bash
npm run test
# Runs Vitest test suite
```

---

## Making Changes

### Create a Feature Branch

```bash
# Always create a new branch for each feature/fix
git checkout -b feature/your-feature-name

# Good branch names:
# - feature/voice-input-improvements
# - fix/chat-session-persistence
# - docs/api-documentation
# - refactor/component-structure
```

### Branch Naming Convention

```
<type>/<description>

Types:
- feature/  → New feature
- fix/      → Bug fix
- refactor/ → Code refactoring
- docs/     → Documentation
- test/     → Test improvements
- perf/     → Performance improvements
- style/    → Code style changes
```

---

## Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Example

```
feat(chat): add message search functionality

Add ability to search through chat history by keyword.
Implements client-side filtering for performance.

Closes #123
```

### Commit Types

- **feat**: A new feature
- **fix**: A bug fix
- **docs**: Documentation only changes
- **style**: Changes that don't affect code meaning
- **refactor**: Code change without feature/fix
- **perf**: Improves performance
- **test**: Adding/updating tests
- **chore**: Changes to build process or dependencies

### Commit Best Practices

✅ **Do**:
- Make small, focused commits
- Write clear commit messages
- Reference issues in commits
- Commit related changes together
- Use descriptive subject lines

❌ **Don't**:
- Mix multiple unrelated changes
- Commit large files
- Use vague messages like "update" or "fix"
- Commit without testing

---

## Pull Request Process

### Before Submitting

1. **Sync with Main Branch**
   ```bash
   git fetch upstream
   git merge upstream/main
   ```

2. **Run All Checks**
   ```bash
   npm run lint    # Check linting
   npm run test    # Run tests
   npm run build   # Verify build succeeds
   ```

3. **Update Documentation**
   - Update README.md if needed
   - Add comments to complex code
   - Update CHANGELOG.md

### Submitting PR

1. Push to your fork
   ```bash
   git push origin feature/your-feature-name
   ```

2. Create Pull Request on GitHub
   - Use clear title describing the change
   - Reference any related issues (#123)
   - Provide detailed description of changes

3. Fill PR Template
   ```markdown
   ## Description
   Brief description of changes

   ## Type of Change
   - [ ] Bug fix
   - [ ] New feature
   - [ ] Breaking change
   - [ ] Documentation update

   ## Testing
   How was this tested?

   ## Checklist
   - [ ] Linting passes
   - [ ] Tests pass
   - [ ] Documentation updated
   - [ ] No breaking changes
   ```

### PR Review Process

- Maintainers will review your PR
- Respond to review comments
- Make requested changes in new commits
- Re-request review after changes

### Merging

Once approved:
- PR will be merged to main branch
- Your branch will be deleted
- Changes available in next release

---

## Coding Standards

### JavaScript/React Style Guide

#### Variable Naming

```javascript
// ✅ Good
const userMessages = [];
const isLoading = false;
const handleSendMessage = () => {};

// ❌ Avoid
const msgs = [];
const loading = false;
const send = () => {};
```

#### Component Naming

```javascript
// ✅ Good
export default function ChatComposer() {}
export function MessageList() {}
export const UserCard = () => {};

// ❌ Avoid
export default function chatcomposer() {}
export function messageList() {}
```

#### File Organization

```javascript
// 1. Imports
import React, { useState } from 'react';
import { Button } from './ui';

// 2. Constants
const MAX_MESSAGES = 100;

// 3. Component
export default function MyComponent() {
  // 4. State
  const [state, setState] = useState(null);
  
  // 5. Effects
  useEffect(() => {}, []);
  
  // 6. Handlers
  const handleClick = () => {};
  
  // 7. Render
  return <div>...</div>;
}
```

#### Comments

```javascript
// ✅ Good - Explains why
// Cache result to avoid recalculating on every render
const memoizedValue = useMemo(() => expensiveCalculation(), [deps]);

// ❌ Avoid - Obvious
// Set loading to true
setLoading(true);
```

### React Best Practices

- ✅ Use functional components with hooks
- ✅ Keep components small and focused
- ✅ Extract logic into custom hooks
- ✅ Memoize expensive computations
- ✅ Use prop-types or TypeScript
- ✅ Handle loading and error states

---

## Testing

### Writing Tests

```javascript
// ✅ Example test file
import { renderHook, act } from '@testing-library/react';
import { useChatSession } from './useChatSession';

describe('useChatSession', () => {
  it('should initialize with welcome message', () => {
    const { result } = renderHook(() => useChatSession());
    expect(result.current.messages).toHaveLength(1);
  });

  it('should append new messages', () => {
    const { result } = renderHook(() => useChatSession());
    
    act(() => {
      result.current.appendMessage({ text: 'Hello' });
    });
    
    expect(result.current.messages).toHaveLength(2);
  });
});
```

### Test Coverage

- Aim for 80%+ coverage
- Test public APIs and user interactions
- Test error cases and edge cases
- Mock external dependencies

---

## Documentation

### Code Documentation

```javascript
/**
 * Generates AI response for user message
 * 
 * @async
 * @param {Object} params
 * @param {Array} params.history - Chat history
 * @param {string} params.language - Response language
 * 
 * @returns {Promise<string>} Generated response
 * @throws {Error} If API call fails
 * 
 * @example
 * const response = await generateChatReply({
 *   history: [],
 *   language: 'en'
 * });
 */
export async function generateChatReply(params) {
  // implementation
}
```

### Documentation Files

When adding features:
- Update README.md with new feature description
- Add API documentation to CODE_COMMENTS_GUIDE.md
- Update ARCHITECTURE.md if structure changes
- Add troubleshooting tips to TROUBLESHOOTING.md

---

## Reporting Bugs

### Before Submitting

1. Search existing issues for duplicates
2. Check TROUBLESHOOTING.md for solutions
3. Test with latest code
4. Gather reproduction steps

### Bug Report Template

```markdown
## Description
Brief description of the bug

## Steps to Reproduce
1. Step 1
2. Step 2
3. Step 3

## Expected Behavior
What should happen

## Actual Behavior
What actually happens

## Environment
- Browser: Chrome 120
- OS: Windows 11
- Node: 18.19

## Screenshots
[If applicable]

## Error Message
[Full error message if applicable]
```

---

## Feature Requests

### Submitting Requests

1. Use title: `[Feature Request] Brief description`
2. Provide use case and motivation
3. Suggest implementation if possible
4. Discuss with maintainers

### Feature Request Template

```markdown
## Description
Clear description of the requested feature

## Motivation
Why is this feature needed?

## Proposed Solution
How should this be implemented?

## Alternative Solutions
Other approaches considered

## Additional Context
Any other relevant information
```

---

## Questions?

- Check existing issues/discussions
- Read ARCHITECTURE.md and documentation
- Ask in GitHub Discussions
- Email maintainers

---

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- GitHub contributors page

Thank you for contributing to CSE AI Chat Mentor! 🎉

