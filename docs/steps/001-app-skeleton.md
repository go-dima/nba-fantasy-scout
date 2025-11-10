# Step 001: App Skeleton - Frontend Only

**Estimated Time**: 1-2 hours
**Prerequisites**: None
**Goal**: Create a React + TypeScript + Vite frontend application that runs locally

---

## Overview

This step sets up:
- React + TypeScript + Vite project
- Tailwind CSS for styling
- Basic app structure with health check display
- NBA API configuration

**Note**: This is a frontend-only application. No backend/server needed!

---

## Commands

```bash
# Navigate to project root
cd /Users/dima.g/Library/github/nba-fantasy-scout

# Create Vite + React + TypeScript project
npm create vite@latest frontend -- --template react-ts

# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Install Tailwind CSS
npm install -D tailwindcss@^3.4.0 postcss autoprefixer
npx tailwindcss init -p

# Install axios for API calls
npm install axios@^1.6.2
```

---

## Files to Create/Modify

### 1. `frontend/tailwind.config.js`

Replace entire contents:

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'nba-blue': '#1d428a',
        'nba-red': '#c8102e',
      },
      fontFamily: {
        'heading': ['Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
```

### 2. `frontend/src/index.css`

Replace entire contents:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

### 3. `frontend/src/config/nba.config.ts`

Create new file:

```typescript
/**
 * NBA Fantasy API Configuration
 * Single source of truth for all NBA Fantasy URLs
 */
export const NBA_CONFIG = {
  // Base URL
  BASE_URL: 'https://en.nbafantasy.nba.com',

  // API endpoints (relative paths)
  API: {
    ME: '/api/me/',
    MY_TEAM: '/api/my-team',
    BOOTSTRAP: '/api/bootstrap-static/',
    ELEMENT_SUMMARY: '/api/element-summary',
    FIXTURES: '/api/fixtures/',
  },
} as const;
```

### 4. `frontend/src/App.tsx`

Replace entire contents:

```typescript
import { useState } from 'react';
import './App.css';

function App() {
  const [cookieStatus, setCookieStatus] = useState<'not_set' | 'checking' | 'valid' | 'invalid'>('not_set');

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <h1 className="text-4xl font-heading font-bold uppercase tracking-wider mb-4">
          NBA Fantasy Scout
        </h1>
        <p className="text-gray-400 mb-6">
          Your advanced player analysis tool
        </p>

        {/* Cookie Status */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <h2 className="text-xl font-semibold mb-2">Authentication Status</h2>

          {cookieStatus === 'not_set' && (
            <div className="text-gray-400">
              <p>Cookie not configured yet</p>
              <p className="text-sm mt-2">
                See step 002 for instructions on how to extract your cookie
              </p>
            </div>
          )}

          {cookieStatus === 'checking' && (
            <p className="text-blue-400">Checking cookie...</p>
          )}

          {cookieStatus === 'valid' && (
            <p className="text-green-400">✓ Authenticated</p>
          )}

          {cookieStatus === 'invalid' && (
            <p className="text-red-400">❌ Cookie invalid or expired</p>
          )}
        </div>

        {/* Placeholder */}
        <div className="bg-gray-800 rounded-lg p-4">
          <p className="text-gray-400 text-sm">
            Roster view will appear here...
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
```

### 5. `frontend/.env.example`

Create new file:

```env
# NBA Fantasy Authentication Cookie
# See docs/steps/002-client-and-auth.md for instructions on how to get this
VITE_NBA_COOKIE=your_cookie_string_here

# Optional: Custom User Agent
VITE_USER_AGENT=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36
```

### 6. `frontend/.gitignore`

Verify `.env` is ignored (should be there from Vite template):

```
# Environment
.env
.env.local
.env.*.local
```

---

## Testing

### 1. Start Development Server

```bash
cd frontend
npm run dev
```

### 2. Open Browser

Navigate to `http://localhost:5173`

You should see:
- "NBA Fantasy Scout" heading
- "Authentication Status" section showing "Cookie not configured yet"
- Placeholder text for roster view

### 3. Verify Tailwind

Check that:
- Dark background is applied
- Text is white
- Rounded cards display correctly

---

## Success Criteria

- [ ] Frontend runs on `http://localhost:5173`
- [ ] "NBA Fantasy Scout" heading displays
- [ ] Tailwind CSS styles applied correctly
- [ ] Dark theme (gray-900 background)
- [ ] Authentication status card displays
- [ ] No console errors in browser DevTools
- [ ] No TypeScript compilation errors
- [ ] NBA config file created with base URL

---

## Troubleshooting

### Port 5173 already in use

```bash
# Kill process on port
lsof -ti:5173 | xargs kill -9

# Or specify different port
npm run dev -- --port 5174
```

### Tailwind not working

```bash
# Verify tailwind.config.js exists
cat tailwind.config.js

# Restart dev server
# Ctrl+C then npm run dev
```

### TypeScript errors

```bash
# Check TypeScript config
cat tsconfig.json

# Restart TypeScript server in VS Code
# Cmd+Shift+P → "TypeScript: Restart TS Server"
```

---

## Project Structure After This Step

```
nba-fantasy-scout/
├── frontend/
│   ├── src/
│   │   ├── config/
│   │   │   └── nba.config.ts       ✅ Created
│   │   ├── App.tsx                 ✅ Modified
│   │   └── index.css               ✅ Modified
│   ├── .env.example                ✅ Created
│   ├── .gitignore                  ✅ Verified
│   ├── tailwind.config.js          ✅ Modified
│   └── package.json                ✅ Modified
└── docs/
    └── steps/
        └── 001-app-skeleton.md      (this file)
```

---

## What We Accomplished

✅ **Frontend Setup**:
- React + TypeScript + Vite project
- Tailwind CSS configured
- Dark theme matching NBA Fantasy aesthetic
- NBA config with single base URL definition

✅ **Architecture Decision**:
- **Frontend-only application** (no backend server needed!)
- Cookie-based authentication (manual extraction)
- Simpler development and deployment

---

## Next Step

➡️ [Step 002: Cookie Extraction & NBA API Client](./002-client-and-auth.md) - Learn how to extract your cookie and set up the API client
