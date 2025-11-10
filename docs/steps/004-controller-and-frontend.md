# Step 004: Weekly Schedule Display

**Estimated Time**: 2-3 hours
**Prerequisites**: Steps 001, 002, 003 complete
**Goal**: Display user's roster with weekly game schedule in a simple table format

---

## Overview

This step implements:
- Weekly schedule table showing roster players and their games for the next 7 days
- Hook for fetching roster data and upcoming fixtures
- Integration with existing cookie-based authentication
- Loading and error states

**Note**: This is a simplified approach that uses the existing backend proxy and cookie-based authentication. No login form or complex state management needed.

---

## Part 1: Create Components (1-2 hours)

### Files to Create

#### 1. `frontend/src/components/WeeklyScheduleTable.tsx`

Create new file:

```typescript
import { Team } from '../types/nba.types';

export interface GameInfo {
  opponent: Team;
  isHome: boolean;
  kickoffTime: string;
}

export interface PlayerSchedule {
  playerId: number;
  playerName: string;
  teamName: string;
  position: string;
  gamesByDay: Record<string, GameInfo | null>; // ISO date string as key
}

interface WeeklyScheduleTableProps {
  schedule: PlayerSchedule[];
  weekDays: string[]; // Array of ISO date strings
  isLoading: boolean;
  error: string | null;
}

export const WeeklyScheduleTable = ({
  schedule,
  weekDays,
  isLoading,
  error,
}: WeeklyScheduleTableProps) => {
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-gray-400">Loading weekly schedule...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded">
        <p className="font-semibold">Failed to load schedule</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (schedule.length === 0) {
    return (
      <div className="bg-gray-800 rounded-lg p-4">
        <p className="text-gray-400 text-sm">No roster data available.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg p-4 overflow-x-auto">
      <h2 className="text-2xl font-bold text-white mb-4">Weekly Schedule</h2>
      <table className="w-full min-w-max text-left">
        <thead>
          <tr className="border-b border-gray-700">
            <th className="py-3 px-4 text-gray-300 font-semibold sticky left-0 bg-gray-800 z-10">
              Player
            </th>
            {weekDays.map((day) => {
              const date = new Date(day);
              const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
              const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              return (
                <th key={day} className="py-3 px-4 text-gray-300 font-semibold text-center">
                  <div>{dayName}</div>
                  <div className="text-xs text-gray-500">{dateStr}</div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {schedule.map((player) => (
            <tr key={player.playerId} className="border-b border-gray-700 hover:bg-gray-750">
              <td className="py-3 px-4 sticky left-0 bg-gray-800 z-10">
                <div className="font-semibold text-white">{player.playerName}</div>
                <div className="text-sm text-gray-400">
                  {player.teamName} • {player.position}
                </div>
              </td>
              {weekDays.map((day) => {
                const game = player.gamesByDay[day];
                if (!game) {
                  return (
                    <td key={day} className="py-3 px-4 text-center">
                      <div className="text-gray-600">-</div>
                    </td>
                  );
                }

                const time = new Date(game.kickoffTime).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                });

                return (
                  <td key={day} className="py-3 px-4 text-center bg-blue-900/20">
                    <div className="text-white font-semibold">
                      {game.isHome ? 'vs' : '@'} {game.opponent.short_name}
                    </div>
                    <div className="text-xs text-gray-400">{time}</div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
```

---

## Part 2: Create Data Hook (1 hour)

### Files to Create

#### 1. `frontend/src/hooks/useWeeklySchedule.ts`

Create new file:

```typescript
import { useState, useEffect } from 'react';
import { NBAApiService } from '../services/nba-api.service';
import { PlayerSchedule, GameInfo } from '../components/WeeklyScheduleTable';
import { Team } from '../types/nba.types';

interface WeeklyScheduleState {
  schedule: PlayerSchedule[];
  weekDays: string[];
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook to fetch and process weekly game schedule for roster players
 */
export const useWeeklySchedule = (teamId: number | null) => {
  const [state, setState] = useState<WeeklyScheduleState>({
    schedule: [],
    weekDays: [],
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    if (!teamId) {
      setState({
        schedule: [],
        weekDays: [],
        isLoading: false,
        error: 'No team ID provided',
      });
      return;
    }

    const fetchSchedule = async () => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const apiClient = new NBAApiService();

        console.log('📊 Fetching roster and bootstrap data...');

        // Fetch roster and bootstrap data in parallel
        const [rosterData, bootstrapData] = await Promise.all([
          apiClient.getRoster(teamId),
          apiClient.getBootstrapData(),
        ]);

        console.log('📅 Fetching player fixtures...');

        // Create lookup maps
        const playerMap = new Map(bootstrapData.elements.map((p) => [p.id, p]));
        const teamMap = new Map(bootstrapData.teams.map((t) => [t.id, t]));

        // Get next 7 days (starting from today)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const weekDays: string[] = [];
        for (let i = 0; i < 7; i++) {
          const day = new Date(today);
          day.setDate(today.getDate() + i);
          weekDays.push(day.toISOString().split('T')[0]);
        }

        const endDate = new Date(today);
        endDate.setDate(today.getDate() + 7);

        // Fetch fixtures for all roster players
        const fixturePromises = rosterData.picks.map(async (pick) => {
          try {
            const summary = await apiClient.getPlayerSummary(pick.element);
            const player = playerMap.get(pick.element);
            const team = teamMap.get(player?.team || 0);

            if (!player || !team) {
              return null;
            }

            // Filter fixtures to next 7 days
            const upcomingFixtures = summary.fixtures.filter((fixture) => {
              const fixtureDate = new Date(fixture.kickoff_time);
              return fixtureDate >= today && fixtureDate < endDate;
            });

            // Group fixtures by day
            const gamesByDay: Record<string, GameInfo | null> = {};
            weekDays.forEach((day) => {
              gamesByDay[day] = null;
            });

            upcomingFixtures.forEach((fixture) => {
              const fixtureDate = new Date(fixture.kickoff_time);
              const dayKey = fixtureDate.toISOString().split('T')[0];

              const opponentTeamId = fixture.is_home ? fixture.team_a : fixture.team_h;
              const opponentTeam = teamMap.get(opponentTeamId);

              if (opponentTeam && gamesByDay.hasOwnProperty(dayKey)) {
                gamesByDay[dayKey] = {
                  opponent: opponentTeam,
                  isHome: fixture.is_home,
                  kickoffTime: fixture.kickoff_time,
                };
              }
            });

            return {
              playerId: player.id,
              playerName: player.web_name,
              teamName: team.short_name,
              position: player.element_type === 1 ? 'F' : 'G',
              gamesByDay,
            };
          } catch (error) {
            console.error(`Failed to fetch fixtures for player ${pick.element}:`, error);
            return null;
          }
        });

        const schedules = await Promise.all(fixturePromises);
        const validSchedules = schedules.filter((s): s is PlayerSchedule => s !== null);

        console.log('✅ Weekly schedule loaded');

        setState({
          schedule: validSchedules,
          weekDays,
          isLoading: false,
          error: null,
        });
      } catch (error) {
        console.error('❌ Failed to fetch weekly schedule:', error);
        setState({
          schedule: [],
          weekDays: [],
          isLoading: false,
          error: (error as Error).message,
        });
      }
    };

    fetchSchedule();
  }, [teamId]);

  return state;
};
```

---

## Part 3: Update App (15 minutes)

### Update `frontend/src/App.tsx`

Replace the roster placeholder section with the weekly schedule table:

```typescript
import { useState, useEffect } from 'react';
import { NBAApiService } from './services/nba-api.service';
import { WeeklyScheduleTable } from './components/WeeklyScheduleTable';
import { useWeeklySchedule } from './hooks/useWeeklySchedule';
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

  // Fetch weekly schedule
  const { schedule, weekDays, isLoading, error } = useWeeklySchedule(teamId);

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

        {/* Weekly Schedule */}
        {cookieStatus === 'valid' && teamId && (
          <WeeklyScheduleTable
            schedule={schedule}
            weekDays={weekDays}
            isLoading={isLoading}
            error={error}
          />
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
npm start
```

### 2. Start Frontend

```bash
cd frontend
npm run dev
```

### 3. Test Flow

1. Open `http://localhost:5173`
2. Should see "✓ Authenticated" with team ID
3. Loading spinner appears while fetching schedule
4. Weekly schedule table appears with:
   - Roster players in rows
   - 7 days of the week in columns
   - Games showing opponent and time
   - Home games: "vs TEAM"
   - Away games: "@ TEAM"
   - Empty cells for days without games

### 4. Verify Data

Check that:
- All 10 roster players appear
- Games are correctly mapped to days
- Home/away indicators are correct
- Game times display in local timezone
- Blue background highlights cells with games

---

## Success Criteria

- [ ] Weekly schedule table displays correctly
- [ ] Shows roster players with team and position
- [ ] 7-day columns with dates
- [ ] Games show opponent team abbreviation
- [ ] Home/away indicator (vs/@) works
- [ ] Game times displayed
- [ ] Blue highlight for scheduled games
- [ ] Gray/empty for days without games
- [ ] Horizontal scroll works on mobile
- [ ] Loading state shows during fetch
- [ ] Error state handled gracefully
- [ ] No console errors
- [ ] No TypeScript errors

---

## Troubleshooting

### Table not displaying

- Check browser console for errors
- Verify cookie is still valid
- Check Network tab for API request failures

### Games missing

- Some players may not have fixtures in next 7 days
- This is expected - table will show empty cells
- Verify date filtering logic is correct

### Wrong opponents

- Check fixture.is_home to determine opponent
- Home game: opponent is team_a
- Away game: opponent is team_h

### Performance issues

- Loading 10 player fixtures takes ~5-10 seconds
- This is normal - separate API request per player
- Consider caching in future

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
│   │   └── useWeeklySchedule.ts      ✅ Created
│   ├── components/
│   │   └── WeeklyScheduleTable.tsx   ✅ Created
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

✅ **Weekly Schedule View**:
- Simple table layout showing games for the week
- Easy to scan which players have games each day
- Home/away indicators for quick reference
- Game times for planning

✅ **Frontend-Only**:
- Uses existing backend proxy
- Cookie-based authentication
- No complex state management
- No additional dependencies

✅ **User Flow Complete**:
- User starts backend and frontend
- Cookie authenticates automatically
- Weekly schedule loads and displays
- User can see all games at a glance

---

## Next Steps (Optional)

Future enhancements:
- Player statistics integration (from Step 003)
- Sortable columns
- Filter by position or team
- Highlight current day
- Add weekly summary (total games)
- Export to calendar

---

**Basic weekly schedule display is complete!** 🎉
