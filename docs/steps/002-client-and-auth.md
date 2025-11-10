# Step 002: Cookie Extraction & NBA API Client

**Estimated Time**: 30 minutes - 1 hour
**Prerequisites**: Step 001 complete
**Goal**: Extract authentication cookie from browser and set up NBA API client for frontend

---

## Overview

This step implements:
- Manual cookie extraction from browser DevTools (one-time, 2 minutes)
- NBA API client using axios with cookie header
- Cookie validation endpoint
- Simple authentication check

**No Puppeteer needed! No backend server needed!**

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

#### 5. Save to `.env` File

```bash
cd /Users/dima.g/Library/github/nba-fantasy-scout/frontend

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
VITE_NBA_COOKIE=sessionid=abc123...; csrftoken=xyz789...; other_cookie=value...
VITE_USER_AGENT=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36
```

**Important**:
- Keep the entire cookie string on one line
- Do NOT add quotes around it
- Make sure there are no line breaks

---

## Part 2: NBA API Client (20-30 minutes)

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
  events: Event[];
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

export interface Event {
  id: number;
  name: string;
  deadline_time: string;
  finished: boolean;
  is_current: boolean;
}
```

#### 2. `frontend/src/services/nba-api.service.ts`

Create new file:

```typescript
import axios, { AxiosInstance } from 'axios';
import { NBA_CONFIG } from '../config/nba.config';
import { RosterData, UserProfile, BootstrapData } from '../types/nba.types';

/**
 * NBA Fantasy API Client
 * Uses cookie from environment for authentication
 */
export class NBAApiService {
  private client: AxiosInstance;

  constructor() {
    const cookie = import.meta.env.VITE_NBA_COOKIE || '';
    const userAgent = import.meta.env.VITE_USER_AGENT || 'Mozilla/5.0';

    this.client = axios.create({
      baseURL: NBA_CONFIG.BASE_URL,
      timeout: 15000,
      headers: {
        'Cookie': cookie,
        'User-Agent': userAgent,
      },
    });
  }

  /**
   * Verify authentication by checking /api/me/
   * Returns team ID if authenticated, null otherwise
   */
  async verifyAuth(): Promise<number | null> {
    try {
      const response = await this.client.get<UserProfile>(NBA_CONFIG.API.ME);
      return response.data.player;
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

#### 3. Update `frontend/src/App.tsx`

Replace entire contents:

```typescript
import { useState, useEffect } from 'react';
import { NBAApiService } from './services/nba-api.service';
import './App.css';

function App() {
  const [cookieStatus, setCookieStatus] = useState<'not_set' | 'checking' | 'valid' | 'invalid'>('not_set');
  const [teamId, setTeamId] = useState<number | null>(null);

  useEffect(() => {
    // Check if cookie is set
    const cookie = import.meta.env.VITE_NBA_COOKIE;

    if (!cookie || cookie === 'your_cookie_string_here') {
      setCookieStatus('not_set');
      return;
    }

    // Verify cookie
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
              <p className="mb-2">⚠️ Cookie not configured</p>
              <div className="bg-gray-900 rounded p-3 text-sm">
                <p className="font-semibold mb-2">To get started:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Login to NBA Fantasy in your browser</li>
                  <li>Open DevTools (F12)</li>
                  <li>Go to Network tab and find /api/me/ request</li>
                  <li>Copy the Cookie header value</li>
                  <li>Paste it in <code className="text-blue-400">.env</code> file</li>
                  <li>Restart dev server</li>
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

## Part 3: Test Cookie (5 minutes)

### 1. Restart Development Server

```bash
# Stop server if running (Ctrl+C)
# Start again
cd frontend
npm run dev
```

**Important**: Vite requires restart for `.env` changes!

### 2. Open Browser

Navigate to `http://localhost:5173`

### 3. Check Authentication Status

You should see one of:

- **"Cookie not configured"** - Need to add cookie to `.env`
- **"Verifying cookie..."** - Checking with NBA API
- **"✓ Authenticated"** with Team ID - Success!
- **"❌ Cookie invalid or expired"** - Extract new cookie

---

## Success Criteria

- [ ] Cookie extracted from browser DevTools
- [ ] `.env` file created with `VITE_NBA_COOKIE`
- [ ] NBA API service created
- [ ] Types defined for API responses
- [ ] App verifies authentication on load
- [ ] "✓ Authenticated" message shows with Team ID
- [ ] No CORS errors (same-origin requests work)
- [ ] No console errors

---

## Troubleshooting

### "Cookie not configured" message

- Check `.env` file exists in `frontend/` directory
- Verify cookie is on line starting with `VITE_NBA_COOKIE=`
- No quotes around cookie value
- Restart dev server

### "Cookie invalid or expired"

- Extract a fresh cookie from browser
- Make sure you're logged in to NBA Fantasy
- Check cookie was copied completely (no truncation)
- Try logging out and back in to NBA Fantasy

### CORS errors

If you see CORS errors, this is actually expected! Browsers block cross-origin requests with cookies for security.

**Solution**: Install a CORS browser extension for development:
- Chrome: "CORS Unblock" or "Allow CORS"
- Firefox: "CORS Everywhere"
- Safari: Develop → Disable Cross-Origin Restrictions

**Alternative**: Use a proxy server (see troubleshooting docs)

### TypeScript errors

```bash
npm run build
```

If errors persist, check imports and type definitions.

---

## Project Structure After This Step

```
frontend/
├── src/
│   ├── config/
│   │   └── nba.config.ts
│   ├── types/
│   │   └── nba.types.ts          ✅ Created
│   ├── services/
│   │   └── nba-api.service.ts    ✅ Created
│   ├── App.tsx                   ✅ Modified
│   └── index.css
├── .env                          ✅ Created (git ignored)
├── .env.example
├── tailwind.config.js
└── package.json
```

---

## Key Benefits

✅ **No Backend Required** - Frontend-only application!
✅ **Simple Authentication** - Manual cookie extraction (2 minutes)
✅ **Fast Development** - No server compilation/restart
✅ **Easy Deployment** - Static site hosting (Vercel, Netlify, etc.)
✅ **Matches Python Script** - Same approach as working code

---

## Cookie Lifetime

NBA Fantasy cookies typically last:
- **Several days to weeks** for active sessions
- May expire sooner if you logout or clear browser data
- Extract a new cookie when you see "Cookie invalid"

---

## Next Step

➡️ [Step 003: Calculation Utilities](./003-calculations.md) - Implement player statistics calculations
