# Step 004: Roster Display with Calculations

**Estimated Time**: 3-4 hours
**Prerequisites**: Steps 001, 002, 003 complete
**Goal**: Display user's roster with all calculated statistics

---

## Overview

This step implements:
- Roster data fetching with player histories
- Player card components with all stats
- Team summary display
- Loading and error states
- Complete user flow

---

## Part 1: Create Components (2-3 hours)

### Files to Create

#### 1. `frontend/src/components/PlayerCard.tsx`

Create new file:

```typescript
import { PlayerStats } from '../types/calculations.types';
import { Player, Team } from '../types/nba.types';

interface PlayerCardProps {
  player: Player;
  team: Team;
  stats: PlayerStats;
  position: number;
  multiplier: number;
  isCaptain: boolean;
  isViceCaptain: boolean;
  sellingPrice: number;
}

export const PlayerCard = ({
  player,
  team,
  stats,
  position,
  multiplier,
  isCaptain,
  isViceCaptain,
  sellingPrice,
}: PlayerCardProps) => {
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
            {player.web_name}
            {isCaptain && <span className="ml-2 text-yellow-400">(C)</span>}
            {isViceCaptain && <span className="ml-2 text-gray-400">(VC)</span>}
          </h3>
          <p className="text-sm text-gray-400">
            {team.short_name} • {player.element_type === 1 ? 'F' : 'G'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-green-400">
            ${(sellingPrice / 10).toFixed(1)}M
          </p>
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

#### 2. `frontend/src/hooks/useRoster.ts`

Create new file:

```typescript
import { useState, useEffect } from 'react';
import { NBAApiService } from '../services/nba-api.service';
import { calculatePlayerStats } from '../utils/calculations';
import { RosterData, Player, Team } from '../types/nba.types';
import { PlayerStats } from '../types/calculations.types';

export interface EnrichedPick {
  position: number;
  multiplier: number;
  isCaptain: boolean;
  isViceCaptain: boolean;
  sellingPrice: number;
  purchasePrice: number;
  player: Player;
  team: Team;
  stats: PlayerStats;
}

export interface RosterState {
  picks: EnrichedPick[];
  transfers: RosterData['transfers'];
  lastUpdated: string;
  isLoading: boolean;
  error: string | null;
}

export const useRoster = (teamId: number | null) => {
  const [state, setState] = useState<RosterState>({
    picks: [],
    transfers: { cost: 0, status: '', limit: 0, made: 0, bank: 0, value: 0 },
    lastUpdated: '',
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    if (!teamId) {
      setState(prev => ({ ...prev, isLoading: false, error: 'No team ID' }));
      return;
    }

    const fetchRoster = async () => {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      try {
        const apiClient = new NBAApiService();

        console.log('📊 Fetching roster data...');

        // Fetch roster and bootstrap data
        const [rosterData, bootstrapData] = await Promise.all([
          apiClient.getRoster(teamId),
          apiClient.getBootstrapData(),
        ]);

        console.log('📈 Fetching player histories...');

        // Create maps for quick lookup
        const playerMap = new Map(bootstrapData.elements.map(p => [p.id, p]));
        const teamMap = new Map(bootstrapData.teams.map(t => [t.id, t]));

        // Fetch history for all players (in parallel)
        const historyPromises = rosterData.picks.map(async (pick) => {
          try {
            const summary = await apiClient.getPlayerSummary(pick.element);
            return {
              playerId: pick.element,
              history: summary.history,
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
        const enrichedPicks: EnrichedPick[] = rosterData.picks.map((pick) => {
          const player = playerMap.get(pick.element)!;
          const team = teamMap.get(player.team)!;
          const history = historyMap.get(pick.element) || [];

          // Calculate stats
          const stats = calculatePlayerStats(history, pick.selling_price);

          return {
            position: pick.position,
            multiplier: pick.multiplier,
            isCaptain: pick.is_captain,
            isViceCaptain: pick.is_vice_captain,
            sellingPrice: pick.selling_price,
            purchasePrice: pick.purchase_price,
            player,
            team,
            stats,
          };
        });

        // Sort by position (starters first, then bench)
        enrichedPicks.sort((a, b) => a.position - b.position);

        console.log('✅ Roster data loaded successfully');

        setState({
          picks: enrichedPicks,
          transfers: rosterData.transfers,
          lastUpdated: rosterData.picks_last_updated,
          isLoading: false,
          error: null,
        });
      } catch (error) {
        console.error('❌ Failed to fetch roster:', error);
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: (error as Error).message,
        }));
      }
    };

    fetchRoster();
  }, [teamId]);

  return state;
};
```

#### 3. Update `frontend/src/App.tsx`

Replace entire contents:

```typescript
import { useState, useEffect } from 'react';
import { NBAApiService } from './services/nba-api.service';
import { useRoster } from './hooks/useRoster';
import { PlayerCard } from './components/PlayerCard';
import './App.css';

function App() {
  const [cookieStatus, setCookieStatus] = useState<'not_set' | 'checking' | 'valid' | 'invalid'>('not_set');
  const [teamId, setTeamId] = useState<number | null>(null);

  // Verify authentication
  useEffect(() => {
    const cookie = import.meta.env.VITE_NBA_COOKIE;

    if (!cookie || cookie === 'your_cookie_string_here') {
      setCookieStatus('not_set');
      return;
    }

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

  // Fetch roster data
  const { picks, transfers, lastUpdated, isLoading, error } = useRoster(teamId);

  const starters = picks.filter(p => p.multiplier === 1);
  const bench = picks.filter(p => p.multiplier === 0);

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

        {/* Roster Content */}
        {cookieStatus === 'valid' && teamId && (
          <>
            {/* Loading State */}
            {isLoading && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
                <p className="text-gray-400">Loading roster data...</p>
                <p className="text-gray-500 text-sm mt-2">
                  Fetching player histories and calculating stats
                </p>
              </div>
            )}

            {/* Error State */}
            {error && !isLoading && (
              <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded">
                <p className="font-semibold">Failed to load roster</p>
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Roster Data */}
            {!isLoading && !error && picks.length > 0 && (
              <>
                {/* Team Summary */}
                <div className="bg-gray-800 rounded-lg p-4 mb-6">
                  <h2 className="text-xl font-bold text-white mb-3">Team Summary</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-gray-400 text-sm">Team Value</p>
                      <p className="text-2xl font-bold text-green-400">
                        ${(transfers.value / 10).toFixed(1)}M
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">In Bank</p>
                      <p className="text-2xl font-bold text-blue-400">
                        ${(transfers.bank / 10).toFixed(1)}M
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Transfers</p>
                      <p className="text-2xl font-bold text-white">
                        {transfers.made} / {transfers.limit}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Transfer Cost</p>
                      <p className="text-2xl font-bold text-orange-400">
                        {transfers.cost / 10} pts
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
                    {starters.map((pick) => (
                      <PlayerCard
                        key={pick.player.id}
                        player={pick.player}
                        team={pick.team}
                        stats={pick.stats}
                        position={pick.position}
                        multiplier={pick.multiplier}
                        isCaptain={pick.isCaptain}
                        isViceCaptain={pick.isViceCaptain}
                        sellingPrice={pick.sellingPrice}
                      />
                    ))}
                  </div>
                </div>

                {/* Bench */}
                <div>
                  <h2 className="text-2xl font-bold text-white mb-4">
                    Bench ({bench.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {bench.map((pick) => (
                      <PlayerCard
                        key={pick.player.id}
                        player={pick.player}
                        team={pick.team}
                        stats={pick.stats}
                        position={pick.position}
                        multiplier={pick.multiplier}
                        isCaptain={pick.isCaptain}
                        isViceCaptain={pick.isViceCaptain}
                        sellingPrice={pick.sellingPrice}
                      />
                    ))}
                  </div>
                </div>

                {/* Last Updated */}
                <p className="text-gray-500 text-sm mt-6 text-center">
                  Last updated: {new Date(lastUpdated).toLocaleString()}
                </p>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default App;
```

---

## Part 2: Update Types (15 minutes)

### Update `frontend/src/types/nba.types.ts`

Make sure you have all the types needed. Add if missing:

```typescript
// Ensure these are in the file:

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
```

---

## Testing

### 1. Ensure Cookie is Set

```bash
# Check .env file
cat frontend/.env

# Should see:
# VITE_NBA_COOKIE=your_actual_cookie_string
```

### 2. Start Development Server

```bash
cd frontend
npm run dev
```

### 3. Open Browser

Navigate to `http://localhost:5173`

### 4. Verify Full Flow

You should see:
1. **Authentication**: "✓ Authenticated" with team ID
2. **Loading**: Spinner with "Loading roster data..." message
3. **Team Summary**: Value, bank, transfers displayed
4. **Starting Lineup**: 5 player cards with green borders
5. **Bench**: 5 player cards with gray borders
6. **Player Stats**: All 6 stats showing for each player:
   - Total Points
   - PPG (Points Per Game)
   - Games (with missed games in red)
   - True Value
   - Form
   - Consistency

### 5. Verify Calculations

Pick one player and manually verify:
- Games Played should match games where they had minutes > 0
- PPG = Total Points / Games Played
- True Value = Total Points / (Price in millions)

---

## Success Criteria

- [ ] Cookie authentication working
- [ ] Roster data loads successfully
- [ ] Player histories fetched for all 10 players
- [ ] Statistics calculated for each player
- [ ] Team summary displays correctly
- [ ] Starting lineup shows 5 players (green borders)
- [ ] Bench shows 5 players (gray borders)
- [ ] All 6 stats display on each card
- [ ] Captain/Vice Captain labels show
- [ ] Loading state shows during fetch
- [ ] Error state handles failures
- [ ] Last updated timestamp displays
- [ ] No console errors
- [ ] No TypeScript errors

---

## Troubleshooting

### "Loading roster data..." never finishes

- Check browser console for errors
- Verify cookie is still valid
- Check Network tab for failed API requests
- CORS issues? Install CORS extension

### Some players missing stats

- Check console for "Failed to fetch history" messages
- Some players may not have history yet (new additions)
- This is expected - stats will show as 0

### Slow loading

- Loading 10 player histories takes ~5-10 seconds
- This is normal - NBA API requires separate request per player
- Consider adding progress indicator in future

### CORS errors

Install browser extension:
- Chrome: "CORS Unblock"
- Firefox: "CORS Everywhere"
- Safari: Develop → Disable Cross-Origin Restrictions

---

## Project Structure After This Step

```
frontend/
├── src/
│   ├── config/
│   │   └── nba.config.ts
│   ├── types/
│   │   ├── nba.types.ts
│   │   └── calculations.types.ts
│   ├── services/
│   │   └── nba-api.service.ts
│   ├── utils/
│   │   └── calculations.ts
│   ├── hooks/
│   │   └── useRoster.ts              ✅ Created
│   ├── components/
│   │   └── PlayerCard.tsx            ✅ Created
│   ├── App.tsx                       ✅ Modified
│   ├── App.css
│   └── index.css
├── .env
├── .env.example
├── tailwind.config.js
└── package.json
```

---

## What We Accomplished

✅ **Complete User Flow**:
- User extracts cookie (one-time, 2 minutes)
- App authenticates automatically
- Roster loads with full player details
- All statistics calculated and displayed

✅ **Rich Player Data**:
- Total points and points per game
- Games played and missed
- True value (price efficiency)
- Recent form and consistency
- Captain/Vice Captain indicators
- Team affiliations

✅ **Professional UI**:
- Dark theme matching NBA Fantasy
- Responsive grid layout
- Color-coded stats (green, blue, purple, orange)
- Starter vs bench differentiation
- Loading and error states

✅ **Frontend-Only**:
- No backend server needed!
- Simple deployment (static hosting)
- Fast development workflow

---

## Basic User Flow Complete!

The core functionality from `docs/prd/001.basic-user-flow.txt` is now implemented:

- ✅ User can view their current roster
- ✅ Current player stats displayed (total points, games, PPG, true value)
- ✅ App runs locally with credentials in `.env`

---

## Optional Next Steps

Future enhancements (not in this guide):
- Player search functionality
- Sorting and filtering roster
- Transfer suggestions based on true value
- Gameweek selector
- Player comparison tool
- Historical trends visualization
- Unit tests with Vitest

---

## Deployment

Since this is a frontend-only app, you can deploy to:

**Vercel** (recommended):
```bash
npm install -g vercel
vercel
```

**Netlify**:
```bash
npm run build
# Upload dist/ folder
```

**GitHub Pages**:
```bash
npm run build
# Push dist/ to gh-pages branch
```

**Important**: Don't forget to set `VITE_NBA_COOKIE` environment variable in your hosting platform!

---

**Congratulations!** You now have a fully functional NBA Fantasy Scout application! 🎉
