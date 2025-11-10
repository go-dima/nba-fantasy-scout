# Step 004: Controller & Frontend Integration

**Estimated Time**: 6-8 hours
**Prerequisites**: Steps 001, 002, 003 complete
**Goal**: Integrate calculations with roster endpoint and build frontend UI to display roster with calculated stats

---

## Overview

This step implements:
- Enhanced roster controller with calculated stats
- Frontend auth flow (login, cookie storage)
- Roster display component with player cards
- Loading and error states

---

## Part 1: Backend Integration (2-3 hours)

### Files to Modify

#### 1. `backend/src/controllers/roster.controller.ts`

Update to include calculated stats:

```typescript
import { Request, Response } from 'express';
import { NBAApiService } from '../services/nba-api.service';
import { calculatePlayerStats } from '../utils/calculations';
import { PlayerGameHistory } from '../types/calculations.types';

/**
 * GET /api/roster
 * Get user's roster with calculated statistics
 */
export const getRoster = async (req: Request, res: Response) => {
  try {
    const { cookies, teamId } = req.body;

    if (!cookies || !teamId) {
      return res.status(400).json({
        error: 'Missing data',
        message: 'Cookies and teamId are required',
      });
    }

    console.log('📊 Fetching roster for team:', teamId);

    const apiClient = new NBAApiService(cookies);

    // Fetch roster and bootstrap data
    const [rosterData, bootstrapData] = await Promise.all([
      apiClient.getRoster(teamId),
      apiClient.getBootstrapData(),
    ]);

    // Create maps for quick lookup
    const playerMap = new Map(bootstrapData.elements.map(p => [p.id, p]));
    const teamMap = new Map(bootstrapData.teams.map(t => [t.id, t]));

    console.log('📈 Fetching player histories...');

    // Fetch history for all players in roster
    const historyPromises = rosterData.picks.map(async pick => {
      try {
        const summary = await apiClient.getPlayerSummary(pick.element);
        return {
          playerId: pick.element,
          history: summary.history as PlayerGameHistory[],
        };
      } catch (error) {
        console.error(`Failed to fetch history for player ${pick.element}:`, error);
        return {
          playerId: pick.element,
          history: [],
        };
      }
    });

    const histories = await Promise.all(historyPromises);
    const historyMap = new Map(histories.map(h => [h.playerId, h.history]));

    console.log('🔢 Calculating statistics...');

    // Enrich picks with player data and calculated stats
    const enrichedPicks = rosterData.picks.map(pick => {
      const player = playerMap.get(pick.element);
      const team = teamMap.get(player?.team || 0);
      const history = historyMap.get(pick.element) || [];

      // Calculate stats
      const stats = calculatePlayerStats(history, pick.selling_price);

      return {
        position: pick.position,
        multiplier: pick.multiplier,
        isCaptain: pick.is_captain,
        isViceCaptain: pick.is_vice_captain,
        sellingPrice: pick.selling_price / 10, // Convert to millions
        purchasePrice: pick.purchase_price / 10,
        player: {
          id: player?.id || 0,
          firstName: player?.first_name || '',
          lastName: player?.second_name || '',
          webName: player?.web_name || '',
          elementType: pick.element_type,
          team: {
            id: team?.id || 0,
            name: team?.name || '',
            shortName: team?.short_name || '',
          },
        },
        stats,
      };
    });

    // Sort by position (starters first, then bench)
    enrichedPicks.sort((a, b) => a.position - b.position);

    console.log('✅ Roster data prepared');

    res.json({
      picks: enrichedPicks,
      transfers: {
        cost: rosterData.transfers.cost / 10,
        limit: rosterData.transfers.limit,
        made: rosterData.transfers.made,
        bank: rosterData.transfers.bank / 10,
        value: rosterData.transfers.value / 10,
      },
      lastUpdated: rosterData.picks_last_updated,
    });
  } catch (error) {
    console.error('❌ Roster fetch error:', error);
    res.status(500).json({
      error: 'Failed to fetch roster',
      message: (error as Error).message,
    });
  }
};
```

---

## Part 2: Frontend Authentication (2-3 hours)

### Files to Create

#### 1. `frontend/src/types/api.types.ts`

Create new file:

```typescript
export interface AuthResponse {
  success: boolean;
  teamId: number;
  cookies: any[];
  message: string;
}

export interface PlayerStats {
  gamesPlayed: number;
  gamesMissed: number;
  totalPoints: number;
  pointsPerGame: number;
  trueValue: number;
  currentPrice: number;
  consistency: number;
  form: number;
}

export interface Player {
  id: number;
  firstName: string;
  lastName: string;
  webName: string;
  elementType: number;
  team: {
    id: number;
    name: string;
    shortName: string;
  };
}

export interface RosterPick {
  position: number;
  multiplier: number;
  isCaptain: boolean;
  isViceCaptain: boolean;
  sellingPrice: number;
  purchasePrice: number;
  player: Player;
  stats: PlayerStats;
}

export interface TransferInfo {
  cost: number;
  limit: number;
  made: number;
  bank: number;
  value: number;
}

export interface RosterResponse {
  picks: RosterPick[];
  transfers: TransferInfo;
  lastUpdated: string;
}
```

#### 2. `frontend/src/services/api.ts`

Update to add auth and roster methods:

```typescript
import axios, { AxiosInstance, AxiosError } from 'axios';
import { AuthResponse, RosterResponse } from '../types/api.types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

export interface HealthCheckResponse {
  status: string;
  message: string;
  timestamp: string;
}

export interface ApiError {
  message: string;
  status?: number;
}

export const checkHealth = async (): Promise<HealthCheckResponse> => {
  try {
    const response = await apiClient.get<HealthCheckResponse>('/api/health');
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    throw {
      message: axiosError.message,
      status: axiosError.response?.status,
    } as ApiError;
  }
};

export const login = async (
  username: string,
  password: string
): Promise<AuthResponse> => {
  try {
    const response = await apiClient.post<AuthResponse>('/api/auth/login', {
      username,
      password,
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    throw {
      message: axiosError.response?.data?.message || axiosError.message,
      status: axiosError.response?.status,
    } as ApiError;
  }
};

export const getRoster = async (
  cookies: any[],
  teamId: number
): Promise<RosterResponse> => {
  try {
    const response = await apiClient.post<RosterResponse>('/api/roster', {
      cookies,
      teamId,
    });
    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    throw {
      message: axiosError.response?.data?.message || axiosError.message,
      status: axiosError.response?.status,
    } as ApiError;
  }
};

export default apiClient;
```

#### 3. `frontend/src/hooks/useAuth.ts`

Create new file:

```typescript
import { useState, useEffect } from 'react';
import { login as apiLogin } from '../services/api';

interface AuthState {
  isAuthenticated: boolean;
  teamId: number | null;
  cookies: any[] | null;
  isLoading: boolean;
  error: string | null;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    teamId: null,
    cookies: null,
    isLoading: true,
    error: null,
  });

  // Load auth from localStorage on mount
  useEffect(() => {
    const storedAuth = localStorage.getItem('nba_auth');
    if (storedAuth) {
      try {
        const { teamId, cookies } = JSON.parse(storedAuth);
        setAuthState({
          isAuthenticated: true,
          teamId,
          cookies,
          isLoading: false,
          error: null,
        });
      } catch (error) {
        console.error('Failed to parse stored auth:', error);
        localStorage.removeItem('nba_auth');
        setAuthState(prev => ({ ...prev, isLoading: false }));
      }
    } else {
      setAuthState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  const login = async (username: string, password: string) => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await apiLogin(username, password);

      const authData = {
        teamId: response.teamId,
        cookies: response.cookies,
      };

      // Store in localStorage
      localStorage.setItem('nba_auth', JSON.stringify(authData));

      setAuthState({
        isAuthenticated: true,
        teamId: response.teamId,
        cookies: response.cookies,
        isLoading: false,
        error: null,
      });

      return response;
    } catch (error: any) {
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message || 'Authentication failed',
      }));
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('nba_auth');
    setAuthState({
      isAuthenticated: false,
      teamId: null,
      cookies: null,
      isLoading: false,
      error: null,
    });
  };

  return {
    ...authState,
    login,
    logout,
  };
};
```

---

## Part 3: Frontend Roster Display (2-3 hours)

### Files to Create

#### 1. `frontend/src/components/PlayerCard.tsx`

Create new file:

```typescript
import { RosterPick } from '../types/api.types';

interface PlayerCardProps {
  pick: RosterPick;
}

export const PlayerCard = ({ pick }: PlayerCardProps) => {
  const { player, stats, multiplier, isCaptain, isViceCaptain, sellingPrice } = pick;
  const isStarter = multiplier === 1;

  return (
    <div
      className={`bg-gray-800 rounded-lg p-4 border-2 ${
        isStarter ? 'border-green-500' : 'border-gray-600'
      }`}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-bold text-white">
            {player.webName}
            {isCaptain && <span className="ml-2 text-yellow-400">(C)</span>}
            {isViceCaptain && <span className="ml-2 text-gray-400">(VC)</span>}
          </h3>
          <p className="text-sm text-gray-400">
            {player.team.shortName} • {player.elementType === 1 ? 'F' : 'G'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-green-400">${sellingPrice}M</p>
          <p className="text-xs text-gray-500">
            {isStarter ? 'Starting' : 'Bench'}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gray-900 rounded p-2">
          <p className="text-xs text-gray-400">Total Points</p>
          <p className="text-lg font-bold text-white">{stats.totalPoints}</p>
        </div>

        <div className="bg-gray-900 rounded p-2">
          <p className="text-xs text-gray-400">PPG</p>
          <p className="text-lg font-bold text-white">{stats.pointsPerGame}</p>
        </div>

        <div className="bg-gray-900 rounded p-2">
          <p className="text-xs text-gray-400">Games</p>
          <p className="text-lg font-bold text-white">
            {stats.gamesPlayed}
            {stats.gamesMissed > 0 && (
              <span className="text-red-400 text-sm"> (-{stats.gamesMissed})</span>
            )}
          </p>
        </div>

        <div className="bg-gray-900 rounded p-2">
          <p className="text-xs text-gray-400">True Value</p>
          <p className="text-lg font-bold text-blue-400">{stats.trueValue}</p>
        </div>

        <div className="bg-gray-900 rounded p-2">
          <p className="text-xs text-gray-400">Form</p>
          <p className="text-lg font-bold text-purple-400">{stats.form}</p>
        </div>

        <div className="bg-gray-900 rounded p-2">
          <p className="text-xs text-gray-400">Consistency</p>
          <p className="text-lg font-bold text-orange-400">
            {stats.consistency.toFixed(1)}
          </p>
        </div>
      </div>
    </div>
  );
};
```

#### 2. `frontend/src/components/LoginForm.tsx`

Create new file:

```typescript
import { useState, FormEvent } from 'react';

interface LoginFormProps {
  onLogin: (username: string, password: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

export const LoginForm = ({ onLogin, isLoading, error }: LoginFormProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onLogin(username, password);
  };

  return (
    <div className="max-w-md mx-auto bg-gray-800 rounded-lg p-6">
      <h2 className="text-2xl font-bold text-white mb-4">Login</h2>

      {error && (
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-300 mb-2" htmlFor="username">
            Email
          </label>
          <input
            id="username"
            type="email"
            value={username}
            onChange={e => setUsername(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
            required
            disabled={isLoading}
          />
        </div>

        <div className="mb-6">
          <label className="block text-gray-300 mb-2" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
            required
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p className="text-gray-400 text-sm mt-4 text-center">
        Note: This uses your NBA Fantasy credentials
      </p>
    </div>
  );
};
```

#### 3. `frontend/src/components/RosterView.tsx`

Create new file:

```typescript
import { useQuery } from '@tanstack/react-query';
import { getRoster } from '../services/api';
import { PlayerCard } from './PlayerCard';
import { RosterResponse } from '../types/api.types';

interface RosterViewProps {
  cookies: any[];
  teamId: number;
}

export const RosterView = ({ cookies, teamId }: RosterViewProps) => {
  const { data, isLoading, isError, error } = useQuery<RosterResponse, Error>({
    queryKey: ['roster', teamId],
    queryFn: () => getRoster(cookies, teamId),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <p className="text-gray-400 mt-4">Loading roster...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded">
        <p className="font-semibold">Failed to load roster</p>
        <p className="text-sm">{error?.message}</p>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const starters = data.picks.filter(p => p.multiplier === 1);
  const bench = data.picks.filter(p => p.multiplier === 0);

  return (
    <div>
      {/* Team Summary */}
      <div className="bg-gray-800 rounded-lg p-4 mb-6">
        <h2 className="text-xl font-bold text-white mb-3">Team Summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-gray-400 text-sm">Team Value</p>
            <p className="text-2xl font-bold text-green-400">
              ${data.transfers.value}M
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-sm">In Bank</p>
            <p className="text-2xl font-bold text-blue-400">
              ${data.transfers.bank}M
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-sm">Transfers</p>
            <p className="text-2xl font-bold text-white">
              {data.transfers.made} / {data.transfers.limit}
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-sm">Transfer Cost</p>
            <p className="text-2xl font-bold text-orange-400">
              {data.transfers.cost} pts
            </p>
          </div>
        </div>
      </div>

      {/* Starting Lineup */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-4">
          Starting Lineup ({starters.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {starters.map(pick => (
            <PlayerCard key={pick.player.id} pick={pick} />
          ))}
        </div>
      </div>

      {/* Bench */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-4">
          Bench ({bench.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bench.map(pick => (
            <PlayerCard key={pick.player.id} pick={pick} />
          ))}
        </div>
      </div>

      {/* Last Updated */}
      <p className="text-gray-500 text-sm mt-6 text-center">
        Last updated: {new Date(data.lastUpdated).toLocaleString()}
      </p>
    </div>
  );
};
```

#### 4. `frontend/src/App.tsx`

Update to integrate everything:

```typescript
import { useQuery } from '@tanstack/react-query';
import { checkHealth, HealthCheckResponse, ApiError } from './services/api';
import { useAuth } from './hooks/useAuth';
import { LoginForm } from './components/LoginForm';
import { RosterView } from './components/RosterView';
import './App.css';

function App() {
  const { data: healthData } = useQuery<HealthCheckResponse, ApiError>({
    queryKey: ['health'],
    queryFn: checkHealth,
    refetchInterval: 30000,
  });

  const { isAuthenticated, teamId, cookies, isLoading, error, login, logout } = useAuth();

  const handleLogin = async (username: string, password: string) => {
    await login(username, password);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-4xl font-heading font-bold uppercase tracking-wider">
              NBA Fantasy Scout
            </h1>
            <p className="text-gray-400">Your advanced player analysis tool</p>
          </div>

          {isAuthenticated && (
            <button
              onClick={logout}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
            >
              Logout
            </button>
          )}
        </div>

        {/* Backend Status */}
        {healthData && (
          <div className="bg-gray-800 rounded-lg p-3 mb-6">
            <p className="text-sm text-green-400">✓ Backend Connected</p>
          </div>
        )}

        {/* Main Content */}
        {!isAuthenticated ? (
          <LoginForm onLogin={handleLogin} isLoading={isLoading} error={error} />
        ) : (
          cookies && teamId && <RosterView cookies={cookies} teamId={teamId} />
        )}
      </div>
    </div>
  );
}

export default App;
```

---

## Testing

### 1. Start Backend

```bash
cd backend
npm run dev
```

### 2. Start Frontend

```bash
cd frontend
npm run dev
```

### 3. Test Flow

1. Open `http://localhost:5173`
2. Should see login form
3. Enter NBA Fantasy credentials
4. Click "Login" (will take 10-30 seconds)
5. Should see roster with player cards
6. Verify stats are displayed for each player
7. Test logout button

### 4. Verify Calculations

Check that each player card shows:
- Total Points
- Points Per Game (PPG)
- Games Played (with missed games in red)
- True Value (points per million)
- Form (recent performance)
- Consistency (lower is better)

---

## Success Criteria

- [ ] Backend roster endpoint returns calculated stats
- [ ] Frontend login form works
- [ ] Authentication stores cookies in localStorage
- [ ] Roster loads after login
- [ ] Player cards display all statistics
- [ ] Starting lineup separated from bench
- [ ] Team summary shows value, bank, transfers
- [ ] Logout button clears authentication
- [ ] Loading states shown during async operations
- [ ] Error states handled gracefully
- [ ] All TypeScript types correct
- [ ] No console errors

---

## Troubleshooting

### Login takes too long

- Puppeteer authentication can take 10-30 seconds
- Add loading message to inform user

### Roster fails to load

- Check backend logs for errors
- Verify cookies are valid
- Check teamId is correct

### Stats showing as 0

- Verify player history endpoint is working
- Check calculation functions
- Look for errors in backend logs

### TypeScript errors

```bash
# Frontend
cd frontend
npm run build

# Backend
cd backend
npm run build
```

---

## Project Structure After This Step

```
nba-fantasy-scout/
├── backend/
│   └── src/
│       ├── controllers/
│       │   └── roster.controller.ts     ✅ Modified
│       └── ...
├── frontend/
│   └── src/
│       ├── types/
│       │   └── api.types.ts            ✅ Created
│       ├── services/
│       │   └── api.ts                  ✅ Modified
│       ├── hooks/
│       │   └── useAuth.ts              ✅ Created
│       ├── components/
│       │   ├── PlayerCard.tsx          ✅ Created
│       │   ├── LoginForm.tsx           ✅ Created
│       │   └── RosterView.tsx          ✅ Created
│       └── App.tsx                     ✅ Modified
└── docs/
    └── steps/
        ├── 001-app-skeleton.md
        ├── 002-client-and-auth.md
        ├── 003-calculations.md
        └── 004-controller-and-frontend.md  (this file)
```

---

## What We Accomplished

✅ **Backend**:
- Integrated calculation utilities with roster endpoint
- Enhanced roster response with calculated stats
- Added player history fetching

✅ **Frontend**:
- Built authentication flow with login form
- Implemented roster display with player cards
- Created reusable UI components
- Added loading and error states
- Integrated localStorage for auth persistence

✅ **User Flow**:
- User can login with NBA Fantasy credentials
- User sees their roster with all 10 players
- Each player shows: points, PPG, games, true value, form, consistency
- Starting lineup separated from bench
- Team summary displays value and transfers

---

## Next Steps (Future Enhancements)

Potential additions beyond basic user flow:
- Player search functionality
- Sorting and filtering roster
- Transfer suggestions
- Gameweek selector
- Player comparison tool
- Historical trends visualization

**The basic user flow (001.basic-user-flow.txt) is now complete!**
