# Step 003: Calculation Utilities

**Estimated Time**: 2-3 hours
**Prerequisites**: Step 002 complete
**Goal**: Implement pure calculation functions for player statistics in the frontend

---

## Overview

This step implements:
- Games played/missed calculations
- Points per game calculations
- True value calculations (price efficiency)
- Consistency and form calculations
- TypeScript types for calculations

**Note**: Pure functions that work in frontend - no tests required for this basic implementation!

---

## Part 1: Types & Interfaces (15 minutes)

### Files to Create

#### 1. `frontend/src/types/calculations.types.ts`

Create new file:

```typescript
/**
 * Player game history entry
 */
export interface PlayerGameHistory {
  fixture: number;
  opponent_team: number;
  total_points: number;
  was_home: boolean;
  kickoff_time: string;
  team_h_score: number;
  team_a_score: number;
  round: number;
  minutes: number;
  goals_scored: number;
  assists: number;
  clean_sheets: number;
  goals_conceded: number;
  own_goals: number;
  penalties_saved: number;
  penalties_missed: number;
  yellow_cards: number;
  red_cards: number;
  saves: number;
  bonus: number;
  bps: number;
  influence: string;
  creativity: string;
  threat: string;
  ict_index: string;
  value: number;
  selected: number;
}

/**
 * Calculated player statistics
 */
export interface PlayerStats {
  gamesPlayed: number;
  gamesMissed: number;
  totalPoints: number;
  pointsPerGame: number;
  trueValue: number;           // Points per million
  currentPrice: number;        // In millions
  consistency: number;         // Standard deviation of points
  form: number;                // Last 3-5 games average
}

/**
 * Player with calculated stats
 */
export interface EnrichedPlayer {
  id: number;
  firstName: string;
  lastName: string;
  webName: string;
  teamId: number;
  teamName: string;
  position: string;
  stats: PlayerStats;
  history: PlayerGameHistory[];
}
```

---

## Part 2: Calculation Utilities (1-2 hours)

### Files to Create

#### 1. `frontend/src/utils/calculations.ts`

Create new file:

```typescript
import { PlayerGameHistory, PlayerStats } from '../types/calculations.types';

/**
 * Calculate games played (games where player had minutes > 0)
 */
export function calculateGamesPlayed(history: PlayerGameHistory[]): number {
  return history.filter(game => game.minutes > 0).length;
}

/**
 * Calculate games missed (total games - games played)
 */
export function calculateGamesMissed(history: PlayerGameHistory[]): number {
  const totalGames = history.length;
  const gamesPlayed = calculateGamesPlayed(history);
  return totalGames - gamesPlayed;
}

/**
 * Calculate total points from game history
 */
export function calculateTotalPoints(history: PlayerGameHistory[]): number {
  return history.reduce((sum, game) => sum + game.total_points, 0);
}

/**
 * Calculate points per game (only games played, not missed)
 */
export function calculatePointsPerGame(history: PlayerGameHistory[]): number {
  const gamesPlayed = calculateGamesPlayed(history);

  if (gamesPlayed === 0) {
    return 0;
  }

  const totalPoints = calculateTotalPoints(history);
  return Number((totalPoints / gamesPlayed).toFixed(2));
}

/**
 * Calculate true value (points per million)
 * Formula: (Total Points / Current Price in millions)
 */
export function calculateTrueValue(
  totalPoints: number,
  currentPrice: number
): number {
  if (currentPrice === 0) {
    return 0;
  }

  // Price comes as integer (e.g., 146 = $14.6M)
  const priceInMillions = currentPrice / 10;

  return Number((totalPoints / priceInMillions).toFixed(2));
}

/**
 * Calculate consistency (standard deviation of points)
 * Lower = more consistent
 */
export function calculateConsistency(history: PlayerGameHistory[]): number {
  const gamesPlayed = history.filter(game => game.minutes > 0);

  if (gamesPlayed.length === 0) {
    return 0;
  }

  const points = gamesPlayed.map(game => game.total_points);
  const mean = points.reduce((sum, p) => sum + p, 0) / points.length;

  const squaredDiffs = points.map(p => Math.pow(p - mean, 2));
  const variance = squaredDiffs.reduce((sum, d) => sum + d, 0) / points.length;
  const stdDev = Math.sqrt(variance);

  return Number(stdDev.toFixed(2));
}

/**
 * Calculate recent form (average of last N games)
 */
export function calculateForm(
  history: PlayerGameHistory[],
  numberOfGames: number = 5
): number {
  const gamesPlayed = history.filter(game => game.minutes > 0);

  if (gamesPlayed.length === 0) {
    return 0;
  }

  // Get last N games
  const recentGames = gamesPlayed.slice(-numberOfGames);
  const totalPoints = recentGames.reduce((sum, game) => sum + game.total_points, 0);

  return Number((totalPoints / recentGames.length).toFixed(2));
}

/**
 * Calculate all player statistics
 */
export function calculatePlayerStats(
  history: PlayerGameHistory[],
  currentPrice: number
): PlayerStats {
  const gamesPlayed = calculateGamesPlayed(history);
  const gamesMissed = calculateGamesMissed(history);
  const totalPoints = calculateTotalPoints(history);
  const pointsPerGame = calculatePointsPerGame(history);
  const trueValue = calculateTrueValue(totalPoints, currentPrice);
  const consistency = calculateConsistency(history);
  const form = calculateForm(history);

  return {
    gamesPlayed,
    gamesMissed,
    totalPoints,
    pointsPerGame,
    trueValue,
    currentPrice: currentPrice / 10, // Convert to millions
    consistency,
    form,
  };
}
```

---

## Part 3: Update NBA API Types (15 minutes)

### Update `frontend/src/types/nba.types.ts`

Add player history types to existing file:

```typescript
// Add to existing nba.types.ts

/**
 * Player summary response
 */
export interface PlayerSummary {
  history: PlayerGameHistory[];
  fixtures: PlayerFixture[];
}

export interface PlayerGameHistory {
  fixture: number;
  opponent_team: number;
  total_points: number;
  was_home: boolean;
  kickoff_time: string;
  team_h_score: number;
  team_a_score: number;
  round: number;
  minutes: number;
  goals_scored: number;
  assists: number;
  clean_sheets: number;
  goals_conceded: number;
  own_goals: number;
  penalties_saved: number;
  penalties_missed: number;
  yellow_cards: number;
  red_cards: number;
  saves: number;
  bonus: number;
  bps: number;
  influence: string;
  creativity: string;
  threat: string;
  ict_index: string;
  value: number;
  selected: number;
}

export interface PlayerFixture {
  id: number;
  code: number;
  team_h: number;
  team_a: number;
  event: number;
  finished: boolean;
  minutes: number;
  provisional_start_time: boolean;
  kickoff_time: string;
  event_name: string;
  is_home: boolean;
  difficulty: number;
}
```

---

## Part 4: Update NBA API Service (15 minutes)

### Update `frontend/src/services/nba-api.service.ts`

Add return type for `getPlayerSummary`:

```typescript
import { PlayerSummary } from '../types/nba.types';

// Update getPlayerSummary method:
/**
 * Get player game history and fixtures
 */
async getPlayerSummary(playerId: number): Promise<PlayerSummary> {
  try {
    const response = await this.client.get<PlayerSummary>(
      `${NBA_CONFIG.API.ELEMENT_SUMMARY}/${playerId}/`
    );
    return response.data;
  } catch (error) {
    throw new Error(`Failed to get player summary: ${(error as Error).message}`);
  }
}
```

---

## Testing

### Manual Testing (No unit tests for now)

Create a test file to verify calculations work:

#### `frontend/src/test-calculations.ts` (temporary)

```typescript
import { calculatePlayerStats } from './utils/calculations';
import { PlayerGameHistory } from './types/calculations.types';

// Mock data
const mockHistory: PlayerGameHistory[] = [
  {
    fixture: 1,
    opponent_team: 5,
    total_points: 45,
    was_home: true,
    kickoff_time: '2025-10-22T00:00:00Z',
    team_h_score: 110,
    team_a_score: 105,
    round: 1,
    minutes: 35,
    goals_scored: 0,
    assists: 0,
    clean_sheets: 0,
    goals_conceded: 0,
    own_goals: 0,
    penalties_saved: 0,
    penalties_missed: 0,
    yellow_cards: 0,
    red_cards: 0,
    saves: 0,
    bonus: 2,
    bps: 50,
    influence: '50.0',
    creativity: '30.0',
    threat: '40.0',
    ict_index: '12.0',
    value: 146,
    selected: 50000,
  },
  {
    fixture: 2,
    opponent_team: 10,
    total_points: 62,
    was_home: false,
    kickoff_time: '2025-10-24T00:00:00Z',
    team_h_score: 98,
    team_a_score: 115,
    round: 2,
    minutes: 38,
    goals_scored: 0,
    assists: 0,
    clean_sheets: 0,
    goals_conceded: 0,
    own_goals: 0,
    penalties_saved: 0,
    penalties_missed: 0,
    yellow_cards: 0,
    red_cards: 0,
    saves: 0,
    bonus: 3,
    bps: 65,
    influence: '65.0',
    creativity: '25.0',
    threat: '50.0',
    ict_index: '14.0',
    value: 146,
    selected: 51000,
  },
  {
    fixture: 3,
    opponent_team: 15,
    total_points: 0,
    was_home: true,
    kickoff_time: '2025-10-26T00:00:00Z',
    team_h_score: 102,
    team_a_score: 108,
    round: 3,
    minutes: 0, // Missed game
    goals_scored: 0,
    assists: 0,
    clean_sheets: 0,
    goals_conceded: 0,
    own_goals: 0,
    penalties_saved: 0,
    penalties_missed: 0,
    yellow_cards: 0,
    red_cards: 0,
    saves: 0,
    bonus: 0,
    bps: 0,
    influence: '0.0',
    creativity: '0.0',
    threat: '0.0',
    ict_index: '0.0',
    value: 146,
    selected: 49000,
  },
];

// Test
const stats = calculatePlayerStats(mockHistory, 146);

console.log('Player Stats:', stats);
// Expected output:
// {
//   gamesPlayed: 2,
//   gamesMissed: 1,
//   totalPoints: 107,
//   pointsPerGame: 53.5,
//   trueValue: 7.33,
//   currentPrice: 14.6,
//   consistency: ~8.5,
//   form: 53.5
// }
```

Run test in browser console:
1. Import the file in `App.tsx` temporarily
2. Check console output
3. Verify calculations are correct
4. Remove import after testing

---

## Success Criteria

- [ ] Calculation types created
- [ ] All calculation functions implemented
- [ ] calculateGamesPlayed works
- [ ] calculateGamesMissed works
- [ ] calculatePointsPerGame works
- [ ] calculateTrueValue works
- [ ] calculateConsistency works
- [ ] calculateForm works
- [ ] calculatePlayerStats combines all
- [ ] No TypeScript errors
- [ ] Functions are pure (no side effects)
- [ ] Manual test shows correct calculations

---

## Project Structure After This Step

```
frontend/
├── src/
│   ├── config/
│   │   └── nba.config.ts
│   ├── types/
│   │   ├── nba.types.ts              ✅ Modified
│   │   └── calculations.types.ts     ✅ Created
│   ├── services/
│   │   └── nba-api.service.ts        ✅ Modified
│   ├── utils/
│   │   └── calculations.ts           ✅ Created
│   ├── App.tsx
│   └── index.css
├── .env
├── .env.example
├── tailwind.config.js
└── package.json
```

---

## Key Points

✅ **Pure Functions** - No side effects, easy to test later
✅ **Frontend Only** - All calculations run in browser
✅ **Type Safe** - Full TypeScript support
✅ **Efficient** - Simple calculations, fast execution
✅ **Reusable** - Can use for any player data

---

## Why No Tests?

For this basic implementation:
- Functions are simple and straightforward
- Can add tests later if needed (Step 005 optional)
- Manual testing in browser is sufficient for now
- Focus on getting the app working first

If you want comprehensive testing later, you can add:
- Vitest for unit tests
- 80%+ coverage requirement
- Test fixtures and edge cases

---

## Next Step

➡️ [Step 004: Roster Display with Calculations](./004-controller-and-frontend.md) - Display roster with calculated player stats
