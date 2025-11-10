# Step 002: Cookie Extraction & NBA API Client with Backend Proxy

**Estimated Time**: 30 minutes - 1 hour
**Prerequisites**: Step 001 complete
**Goal**: Extract authentication cookie from browser and set up backend proxy server to handle NBA API authentication

---

## Overview

This step implements:
- Manual cookie extraction from browser DevTools (one-time, 2 minutes)
- Express.js backend proxy server to handle CORS and authentication
- NBA API client routing through localhost proxy
- Cookie validation endpoint
- Simple authentication check

**Why a backend?** Browsers block cross-origin requests with cookies (CORS), so we use a simple Express proxy to forward authenticated requests.

---

## Part 1: Extract Your Cookie (5-10 minutes)

### Step-by-Step Instructions

#### 1. Login to NBA Fantasy

1. Open your browser (Chrome, Firefox, or Safari)
2. Navigate to https://en.nbafantasy.nba.com/
3. Click "Sign In" and login with your credentials
4. Wait for the page to fully load after login

#### 2. Open DevTools

- **Chrome/Edge**: Press `F12` or `Cmd+Option+I` (Mac) / `Ctrl+Shift+I` (Windows)
- **Firefox**: Press `F12` or `Cmd+Option+I` (Mac) / `Ctrl+Shift+I` (Windows)
- **Safari**: Enable Developer menu first (Preferences → Advanced → Show Develop menu), then press `Cmd+Option+I`

#### 3. Navigate to Network Tab

1. Click on the **Network** tab in DevTools
2. Refresh the page (`Cmd+R` or `F5`)
3. In the filter box, type: `me`
4. Look for a request to `me/` or `/api/me/`
5. Click on that request

#### 4. Copy Cookie Header

1. In the request details, find the **Headers** section
2. Scroll down to **Request Headers**
3. Find the `Cookie:` header
4. Click to select the entire cookie value (everything after `Cookie: `)
5. Copy it (`Cmd+C` or `Ctrl+C`)

**Example cookie format:**
```
sessionid=abc123...; csrftoken=xyz789...; other_cookie=value...
```

#### 5. Save to Backend `.env` File

```bash
cd /Users/dima.g/Library/github/nba-fantasy-scout/backend

# Create .env file
cp .env.example .env

# Edit .env file (use your preferred editor)
nano .env
# or
code .env
# or
vim .env
```

Paste your cookie:

```env
NBA_COOKIE=sessionid=abc123...; csrftoken=xyz789...; other_cookie=value...
USER_AGENT=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36
```

**Important**:
- Keep the entire cookie string on one line
- Do NOT add quotes around it
- Make sure there are no line breaks
- Cookie is stored in backend (not frontend) for security

---

## Part 2: Backend Proxy Server (15-20 minutes)

### Files to Create

#### 1. `backend/package.json`

Create backend directory and initialize:

```bash
mkdir backend
cd backend
npm init -y
npm install express axios cors dotenv
```

#### 2. `backend/server.js`

Create the proxy server:

```javascript
const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// NBA Fantasy API base URL
const NBA_API_BASE = 'https://en.nbafantasy.nba.com';

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'NBA Fantasy Scout Backend is running' });
});

// Create axios instance with cookie authentication
const createApiClient = () => {
  const cookie = process.env.NBA_COOKIE || process.env.VITE_NBA_COOKIE;
  const userAgent = process.env.USER_AGENT || process.env.VITE_USER_AGENT || 'Mozilla/5.0';

  if (!cookie) {
    throw new Error('NBA_COOKIE environment variable is not set');
  }

  return axios.create({
    baseURL: NBA_API_BASE,
    timeout: 15000,
    headers: {
      'Cookie': cookie,
      'User-Agent': userAgent,
    },
  });
};

// Proxy endpoint: /api/me/
app.get('/api/me', async (req, res) => {
  try {
    const apiClient = createApiClient();
    const response = await apiClient.get('/api/me/');
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching /api/me/:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch user data',
      message: error.message,
    });
  }
});

// Proxy endpoint: /api/my-team/:teamId
app.get('/api/my-team/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;
    const apiClient = createApiClient();
    const response = await apiClient.get(`/api/my-team/${teamId}/`);
    res.json(response.data);
  } catch (error) {
    console.error(`Error fetching /api/my-team/${req.params.teamId}/:`, error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch team data',
      message: error.message,
    });
  }
});

// Proxy endpoint: /api/bootstrap-static/
app.get('/api/bootstrap-static', async (req, res) => {
  try {
    const apiClient = createApiClient();
    const response = await apiClient.get('/api/bootstrap-static/');
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching /api/bootstrap-static/:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch bootstrap data',
      message: error.message,
    });
  }
});

// Proxy endpoint: /api/element-summary/:playerId
app.get('/api/element-summary/:playerId', async (req, res) => {
  try {
    const { playerId } = req.params;
    const apiClient = createApiClient();
    const response = await apiClient.get(`/api/element-summary/${playerId}/`);
    res.json(response.data);
  } catch (error) {
    console.error(`Error fetching /api/element-summary/${req.params.playerId}/:`, error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch player summary',
      message: error.message,
    });
  }
});

// Proxy endpoint: /api/fixtures/
app.get('/api/fixtures', async (req, res) => {
  try {
    const apiClient = createApiClient();
    const response = await apiClient.get('/api/fixtures/');
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching /api/fixtures/:', error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch fixtures',
      message: error.message,
    });
  }
});

// Verify cookie authentication on startup
async function verifyCookieOnStartup() {
  const cookie = process.env.NBA_COOKIE || process.env.VITE_NBA_COOKIE;

  if (!cookie) {
    console.warn('⚠️  WARNING: NBA_COOKIE or VITE_NBA_COOKIE environment variable is not set!');
    console.warn('⚠️  Please create a .env file with your NBA Fantasy cookie');
    return;
  }

  console.log('🔍 Verifying cookie authentication...');

  try {
    const apiClient = createApiClient();
    const response = await apiClient.get('/api/me/');

    if (response.data?.player?.entry) {
      const teamId = response.data.player.entry;
      const userName = response.data.player.first_name + ' ' + response.data.player.last_name;
      console.log('✅ Cookie is valid!');
      console.log(`👤 Authenticated as: ${userName}`);
      console.log(`🏀 Team ID: ${teamId}`);
    } else {
      console.warn('⚠️  Cookie verification: Unexpected response format');
      console.log('   Response:', JSON.stringify(response.data, null, 2));
    }
  } catch (error) {
    console.error('❌ Cookie verification failed!');
    if (error.response) {
      console.error(`   Status: ${error.response.status} ${error.response.statusText}`);
      if (error.response.status === 401 || error.response.status === 403) {
        console.error('   Cookie is invalid or expired. Please extract a new cookie.');
      }
    } else if (error.code === 'ECONNREFUSED') {
      console.error('   Could not connect to NBA Fantasy API');
    } else {
      console.error(`   Error: ${error.message}`);
    }
  }
}

// Start server
app.listen(PORT, async () => {
  console.log(`\n🚀 NBA Fantasy Scout Backend running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health\n`);

  // Verify cookie on startup
  await verifyCookieOnStartup();
  console.log('\n✨ Server is ready!\n');
});
```

#### 3. `backend/.env.example`

```env
NBA_COOKIE=your_cookie_here
USER_AGENT=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36
PORT=3001
```

#### 4. `backend/.gitignore`

```
node_modules/
.env
```

---

## Part 3: Frontend API Client (15-20 minutes)

### Files to Create

#### 1. `frontend/src/types/nba.types.ts`

Create new file:

```typescript
/**
 * User profile from /api/me/
 */
export interface UserProfile {
  player: number | null;
  watched: number[];
}

/**
 * Roster data from /api/my-team/{team_id}/
 */
export interface RosterData {
  picks: RosterPick[];
  picks_last_updated: string;
  chips: Chip[];
  transfers: TransferInfo;
}

export interface RosterPick {
  element: number;
  position: number;
  multiplier: number;
  is_captain: boolean;
  is_vice_captain: boolean;
  element_type: number;
  selling_price: number;
  purchase_price: number;
}

export interface Chip {
  id: number;
  status_for_entry: string;
  played_by_entry: number[];
  name: string;
}

export interface TransferInfo {
  cost: number;
  status: string;
  limit: number;
  made: number;
  bank: number;
  value: number;
}

/**
 * Bootstrap static data
 */
export interface BootstrapData {
  elements: Player[];
  teams: Team[];
  events: GameEvent[];
}

export interface Player {
  id: number;
  first_name: string;
  second_name: string;
  web_name: string;
  team: number;
  element_type: number;
  now_cost: number;
  total_points: number;
  points_per_game: number;
  form: string;
}

export interface Team {
  id: number;
  name: string;
  short_name: string;
  code: number;
}

export interface GameEvent {
  id: number;
  name: string;
  deadline_time: string;
  finished: boolean;
  is_current: boolean;
}
```

#### 2. Update `frontend/src/config/nba.config.ts`

Update to point to local backend proxy:

```typescript
export const NBA_CONFIG = {
  BASE_URL: 'http://localhost:3001',
  API: {
    ME: '/api/me',
    MY_TEAM: '/api/my-team',
    BOOTSTRAP: '/api/bootstrap-static',
    ELEMENT_SUMMARY: '/api/element-summary',
    FIXTURES: '/api/fixtures',
  },
} as const;
```

#### 3. `frontend/src/services/nba-api.service.ts`

Create new file:

```typescript
import axios, { type AxiosInstance } from 'axios';
import { NBA_CONFIG } from '../config/nba.config';
import type { RosterData, UserProfile, BootstrapData } from '../types/nba.types';

/**
 * NBA Fantasy API Client
 * Routes requests through local backend proxy
 */
export class NBAApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: NBA_CONFIG.BASE_URL,
      timeout: 15000,
    });
  }

  /**
   * Verify authentication by checking /api/me/
   * Returns team ID if authenticated, null otherwise
   */
  async verifyAuth(): Promise<number | null> {
    try {
      const response = await this.client.get<any>(NBA_CONFIG.API.ME);
      console.log('Auth response:', response.data);

      // Handle nested structure: response.data.player.entry
      if (response.data?.player?.entry) {
        return response.data.player.entry;
      }

      return null;
    } catch (error) {
      console.error('Auth verification failed:', error);
      return null;
    }
  }

  /**
   * Get user roster
   */
  async getRoster(teamId: number): Promise<RosterData> {
    try {
      const response = await this.client.get<RosterData>(
        `${NBA_CONFIG.API.MY_TEAM}/${teamId}/`
      );
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get roster: ${(error as Error).message}`);
    }
  }

  /**
   * Get bootstrap data (all players, teams, events)
   */
  async getBootstrapData(): Promise<BootstrapData> {
    try {
      const response = await this.client.get<BootstrapData>(NBA_CONFIG.API.BOOTSTRAP);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get bootstrap data: ${(error as Error).message}`);
    }
  }

  /**
   * Get player game history and fixtures
   */
  async getPlayerSummary(playerId: number): Promise<any> {
    try {
      const response = await this.client.get(
        `${NBA_CONFIG.API.ELEMENT_SUMMARY}/${playerId}/`
      );
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get player summary: ${(error as Error).message}`);
    }
  }

  /**
   * Get fixtures
   */
  async getFixtures(): Promise<any> {
    try {
      const response = await this.client.get(NBA_CONFIG.API.FIXTURES);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get fixtures: ${(error as Error).message}`);
    }
  }
}
```

#### 4. Update `frontend/src/App.tsx`

Replace entire contents:

```typescript
import { useState, useEffect } from 'react';
import { NBAApiService } from './services/nba-api.service';
import './App.css';

function App() {
  const [cookieStatus, setCookieStatus] = useState<'not_set' | 'checking' | 'valid' | 'invalid'>('not_set');
  const [teamId, setTeamId] = useState<number | null>(null);

  useEffect(() => {
    // Verify authentication through backend proxy
    const verifyAuth = async () => {
      setCookieStatus('checking');

      try {
        const apiClient = new NBAApiService();
        const id = await apiClient.verifyAuth();

        if (id) {
          setCookieStatus('valid');
          setTeamId(id);
        } else {
          setCookieStatus('invalid');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setCookieStatus('invalid');
      }
    };

    verifyAuth();
  }, []);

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
              <p className="mb-2">⚠️ Backend not running or cookie not configured</p>
              <div className="bg-gray-900 rounded p-3 text-sm">
                <p className="font-semibold mb-2">To get started:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Make sure backend server is running (<code className="text-blue-400">cd backend && npm start</code>)</li>
                  <li>Ensure backend/.env has your NBA Fantasy cookie</li>
                </ol>
                <p className="mt-3 text-gray-500">
                  See <code>docs/steps/002-client-and-auth.md</code> for detailed instructions
                </p>
              </div>
            </div>
          )}

          {cookieStatus === 'checking' && (
            <div className="flex items-center text-blue-400">
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-blue-500 mr-2"></div>
              <p>Verifying cookie...</p>
            </div>
          )}

          {cookieStatus === 'valid' && teamId && (
            <div className="text-green-400">
              <p className="font-semibold">✓ Authenticated</p>
              <p className="text-sm text-gray-400">Team ID: {teamId}</p>
            </div>
          )}

          {cookieStatus === 'invalid' && (
            <div className="text-red-400">
              <p className="font-semibold">❌ Cookie invalid or expired</p>
              <p className="text-sm mt-1">
                Your cookie may have expired. Extract a new one from your browser.
              </p>
            </div>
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

---

## Part 4: Test the Setup (10 minutes)

### 1. Start Backend Server

In one terminal:

```bash
cd backend
npm start
```

You should see:
```
🚀 NBA Fantasy Scout Backend running on http://localhost:3001
📊 Health check: http://localhost:3001/health

🔍 Verifying cookie authentication...
✅ Cookie is valid!
👤 Authenticated as: [Your Name]
🏀 Team ID: [Your Team ID]

✨ Server is ready!
```

The backend automatically verifies your cookie on startup and displays your authentication status.

### 2. Start Frontend Server

In another terminal:

```bash
cd frontend
npm run dev
```

You should see:
```
VITE v7.2.2  ready in 500 ms
➜  Local:   http://localhost:5173/
```

### 3. Open Browser

Navigate to `http://localhost:5173`

### 4. Check Authentication Status

You should see one of:

- **"Backend not running or cookie not configured"** - Need to start backend or add cookie to backend/.env
- **"Verifying cookie..."** - Checking with NBA API through proxy
- **"✓ Authenticated"** with Team ID - Success!
- **"❌ Cookie invalid or expired"** - Extract new cookie and update backend/.env

---

## Success Criteria

- [ ] Cookie extracted from browser DevTools
- [ ] Backend server created and running on port 3001
- [ ] Backend `.env` file created with `NBA_COOKIE`
- [ ] Frontend updated to use localhost:3001 proxy
- [ ] NBA API service created (without cookie headers)
- [ ] Types defined for API responses
- [ ] App verifies authentication on load through backend proxy
- [ ] "✓ Authenticated" message shows with Team ID
- [ ] No CORS errors (requests go through local backend)
- [ ] No console errors

---

## Troubleshooting

### "Backend not running or cookie not configured" message

- Check backend server is running (`cd backend && npm start`)
- Verify `backend/.env` file exists
- Check cookie is in backend/.env as `NBA_COOKIE=...`
- No quotes around cookie value
- Try restarting backend server

### "Cookie invalid or expired"

- Extract a fresh cookie from browser
- Make sure you're logged in to NBA Fantasy
- Check cookie was copied completely (no truncation)
- Update `backend/.env` with new cookie
- Restart backend server
- Try logging out and back in to NBA Fantasy

### Backend errors

**If backend shows "⚠️ WARNING: NBA_COOKIE environment variable is not set":**
- Verify `backend/.env` file exists
- Check file contains `NBA_COOKIE=...` (not `VITE_NBA_COOKIE`)
- Restart backend server after creating/updating .env

**If backend shows "❌ Cookie verification failed!":**
- Your cookie is invalid or expired
- Extract a new cookie from your browser (see Part 1)
- Update `backend/.env` with the new cookie
- Restart backend server
- If you see "Status: 401" or "403", the cookie is definitely expired

### Connection refused errors

- Make sure backend is running on port 3001
- Check `frontend/src/config/nba.config.ts` has `BASE_URL: 'http://localhost:3001'`
- Verify no other service is using port 3001

### TypeScript errors

```bash
npm run build
```

If errors persist, check imports and type definitions.

---

## Project Structure After This Step

```
nba-fantasy-scout/
├── backend/                      ✅ Created
│   ├── server.js                 ✅ Created
│   ├── package.json              ✅ Created
│   ├── .env                      ✅ Created (git ignored)
│   ├── .env.example              ✅ Created
│   ├── .gitignore                ✅ Created
│   └── node_modules/
├── frontend/
│   ├── src/
│   │   ├── config/
│   │   │   └── nba.config.ts     ✅ Modified (uses localhost:3001)
│   │   ├── types/
│   │   │   └── nba.types.ts      ✅ Created
│   │   ├── services/
│   │   │   └── nba-api.service.ts ✅ Created (no cookie headers)
│   │   ├── App.tsx               ✅ Modified
│   │   └── index.css
│   ├── tailwind.config.js
│   └── package.json
└── docs/
    └── steps/
        └── 002-client-and-auth.md ✅ Updated
```

---

## Key Benefits

✅ **Simple Backend Proxy** - Minimal Express server handles authentication
✅ **No CORS Issues** - Backend forwards requests with cookies
✅ **Secure** - Cookie stored in backend, not exposed to frontend
✅ **Simple Authentication** - Manual cookie extraction (2 minutes)
✅ **Fast Development** - Hot reload for frontend, simple restart for backend
✅ **Matches Python Script** - Same authentication approach as working code

---

## Cookie Lifetime

NBA Fantasy cookies typically last:
- **Several days to weeks** for active sessions
- May expire sooner if you logout or clear browser data
- Extract a new cookie when you see "Cookie invalid"

---

## Next Step

➡️ [Step 003: Calculation Utilities](./003-calculations.md) - Implement player statistics calculations
