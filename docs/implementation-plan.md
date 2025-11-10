# Implementation Plan: NBA Fantasy Scout - Enhanced Player Analysis

**Document Version**: 2.0
**Last Updated**: 2025-01-09
**Status**: Production Scope Defined
**Scope**: Player Performance Analysis (No Matchup/Schedule Analysis)

---

## Executive Summary

This revised implementation plan focuses on **player-centric performance analysis** for the NBA Fantasy Scout application. The scope includes trend analysis, consistency metrics, injury patterns, minutes trends, and value comparisons - features that help users evaluate individual player performance and reliability.

**Out of Scope**: Team matchup quality, schedule density analysis (back-to-backs, rest days), opponent-specific performance, and non-NBA fantasy data sources.

---

## Requirements Overview

### Core Features (From PRD)

From [prd/001.basic-user-flow.txt](prd/001.basic-user-flow.txt):

1. **Roster View**: Display user's current roster with player stats
   - Total points
   - Games played
   - Games missed
   - Price
   - Points per game
   - True value (points per dollar)
   - Total games this week
   - Games left this week

2. **Player Search**: Search for players by name and view extended data

### Enhanced Features (This Plan)

3. **Trend Analysis**
   - Rolling averages (5-game, 10-game windows)
   - Performance momentum indicators (hot/cold/stable)
   - Recent form tracking

4. **Consistency Metrics**
   - Floor (10th percentile performance)
   - Ceiling (90th percentile performance)
   - Variance/standard deviation
   - Consistency scoring (0-100)

5. **Injury Pattern Analysis**
   - DNP detection and categorization
   - Consecutive missed games tracking
   - Availability percentage
   - Injury risk indicators (low/medium/high/very-high)

6. **Minutes Trend Analysis**
   - Average minutes when playing
   - Minutes trends (increasing/decreasing/stable)
   - Role security scoring
   - Recent minutes patterns vs season average

7. **Value Comparison Rankings**
   - Points per dollar across price tiers
   - Position-based value rankings
   - Value trends over time
   - Over/undervalued analysis

8. **Visual Indicator System**
   - Emoji-based quick indicators (🔥❄️📊💎🟢🟡🔴)
   - Color coding for trends
   - Status badges for quick scanning

9. **Weekly Schedule Tracking**
   - Total games in current gameweek
   - Remaining games in current gameweek
   - Helps with weekly lineup decisions

---

## Key Architecture Decisions

### 1. Authentication Strategy

**Method**: Cookie-based session authentication with NBA ID

**Why No Local Database**:
- User provides credentials to fetch their actual roster from NBA Fantasy
- No need to manually maintain roster data
- Always shows current, live roster state
- Eliminates sync issues

**Implementation**:
- Use Puppeteer/Playwright for automated browser login
- Extract session cookies after successful authentication
- Store cookies for subsequent API requests
- Handle cookie expiration with automatic re-authentication

**Credentials**:
- Stored in `.env` file
- Username: dima.g17@gmail.com
- Password: TeamDuncan!2

### 2. Data Source

**NBA Fantasy API** (`https://en.nbafantasy.nba.com/api`)

**Authenticated Endpoints** (requires cookies):
- `/api/me/` - User profile, team ID verification (returns `{"player": 14315, "watched": []}`)
- `/api/entry/{team_id}/` - User profile with leagues, ranks, current event (✅ DISCOVERED)
- `/api/my-team/{team_id}/` - User roster with picks, chips, transfers (✅ DISCOVERED)

**Public Endpoints** (no authentication):
- `/api/bootstrap-static/` - All players data (5-min cache)
- `/api/element-summary/{id}/` - Individual player details (1-min cache)
- `/api/fixtures/` - Game schedules and results (5-min cache)

### 3. Technology Stack

**Frontend**:
- React 18 with TypeScript
- Vite (build tool)
- TanStack Query (React Query) for data fetching and caching
- Tailwind CSS for styling
- shadcn/ui for component library
- React Router for navigation
- Recharts for visualizations

**Backend**:
- Node.js with Express
- TypeScript
- Puppeteer for browser automation
- Axios for HTTP requests
- In-memory caching (respecting API cache policies)

**No Database Required**:
- All data fetched live from NBA Fantasy API
- Session cookies stored in memory or local file
- No user data persistence needed

---

## Data Models & Types

### Enhanced Player Stats Interface

```typescript
// Basic PlayerStats (Phase 2)
interface PlayerStats {
  totalPoints: number;
  gamesPlayed: number;
  gamesMissed: number;
  price: number;
  pointsPerGame: number;
  trueValue: number;
  availabilityPercent: number;
  totalGamesThisWeek: number;      // Total games in current gameweek
  gamesLeftThisWeek: number;       // Unfinished games in current gameweek
}

// Enhanced PlayerStats (Phase 3+)
interface EnhancedPlayerStats extends PlayerStats {
  // Trend Analysis
  trends: {
    rollingAvg5Game: number;
    rollingAvg10Game: number;
    momentum: 'hot' | 'cold' | 'stable';  // Based on recent vs season avg
    trendDirection: 'up' | 'down' | 'stable';
    recentForm: number;  // Last 5 games avg
  };

  // Consistency Metrics
  consistency: {
    floor: number;           // 10th percentile fantasy points
    ceiling: number;         // 90th percentile fantasy points
    variance: number;        // Statistical variance
    standardDeviation: number;
    consistencyScore: number;  // 0-100, higher = more consistent
    range: number;           // ceiling - floor
    rating: 'very-consistent' | 'consistent' | 'variable' | 'volatile';
  };

  // Injury Analysis
  injury: {
    dnpCount: number;
    consecutiveDNPs: number;
    dnpPattern: 'none' | 'isolated' | 'clustered' | 'chronic';
    riskLevel: 'low' | 'medium' | 'high' | 'very-high';
    lastDNPDate: string | null;
    gamesUntilLastDNP: number | null;
  };

  // Minutes Analysis
  minutes: {
    avgMinutesPlayed: number;
    recentMinutesAvg: number;  // Last 5 games
    minutesTrend: 'increasing' | 'decreasing' | 'stable';
    roleSecurityScore: number;  // 0-100, based on consistency
    highMinutesGames: number;   // Games with 30+ minutes
    limitedMinutesGames: number;  // Games with <20 minutes
  };

  // Value Metrics
  value: {
    pointsPerDollar: number;
    positionRank: number;        // Rank within position
    priceTierRank: number;       // Rank within price tier
    valueTrend: 'improving' | 'declining' | 'stable';
    overvaluedScore: number;     // Negative = undervalued, positive = overvalued
  };

  // Visual Indicators
  indicators: {
    availability: string;    // ✅ 🟢 🟡 🟠 ❌
    consistency: string;     // 📊 📈 📉
    value: string;          // 💎 🔥 💰 ⚠️
    trend: string;          // 🔥 ❄️ ➡️
    injury: string;         // 🟢 🟡 🟠 🔴
  };
}
```

### Supporting Interfaces

```typescript
interface RollingAverageData {
  games: number;
  average: number;
  trend: 'up' | 'down' | 'stable';
}

interface ConsistencyAnalysis {
  floor: number;
  ceiling: number;
  variance: number;
  stdDev: number;
  score: number;
  rating: 'very-consistent' | 'consistent' | 'variable' | 'volatile';
}

interface InjuryPattern {
  type: 'none' | 'isolated' | 'clustered' | 'chronic';
  dnpGames: number[];  // Indices of DNP games
  consecutiveStreak: number;
  riskAssessment: string;
}

interface MinutesTrend {
  direction: 'increasing' | 'decreasing' | 'stable';
  confidence: number;  // 0-1
  recentAvg: number;
  seasonAvg: number;
  delta: number;
}

interface ValueTier {
  tier: string;  // e.g., "$10-15M"
  players: Player[];
  avgPointsPerDollar: number;
  playerRankInTier: number;
}
```

---

## Implementation Phases

### Phase 1: Authentication & Endpoint Discovery (Week 1)

**Goal**: Set up authentication and discover the roster endpoint

**STATUS**: ✅ Endpoint Discovery Complete

#### Discovered Endpoints

See [docs/discovered-endpoints.md](discovered-endpoints.md) for full documentation.

**Critical Endpoints Found**:
1. `/api/me/` - Returns `{"player": teamId, "watched": []}` when authenticated
2. `/api/entry/{team_id}/` - User profile, current event, leagues, stats
3. `/api/my-team/{team_id}/` - Roster picks (10 players), chips, transfers

**Authentication Flow**:
1. Use Puppeteer to login at `https://en.nbafantasy.nba.com/`
2. Extract session cookies after successful login
3. Include cookies in all authenticated API requests
4. Verify authentication via `/api/me/` endpoint
5. Get team ID from `/api/me/` response
6. Use team ID to fetch roster from `/api/my-team/{team_id}/`

#### Tasks

1. **Project Setup**
   - Initialize frontend React + TypeScript project with Vite
   - Initialize backend Express + TypeScript project
   - Install dependencies (Puppeteer, Axios, React Query, Recharts, etc.)
   - Configure TypeScript for both projects
   - Set up shared types folder

2. ~~**Endpoint Discovery Script**~~ ✅ COMPLETED
   - ~~Create Puppeteer script to automate login~~
   - ~~Navigate to "My Team" page~~
   - ~~Use network inspection to capture API calls~~
   - ~~Find the endpoint that returns roster data~~
   - ~~Document endpoint structure and response format~~
   - **Result**: [docs/discovered-endpoints.md](discovered-endpoints.md)

3. **Authentication Service**
   - Implement automated login with Puppeteer
   - Extract cookies after successful login
   - Store cookies in memory or secure file
   - Create cookie validation function (check `/api/me/`)
   - Implement automatic re-authentication on expiration

4. **API Client with Authentication**
   - Create authenticated HTTP client
   - Include cookies in all authenticated requests
   - Handle 401/403 errors with automatic reauth
   - Implement retry logic
   - Add request/response logging

**Deliverables**:
- ✅ Documented roster endpoint structure ([docs/discovered-endpoints.md](discovered-endpoints.md))
- Working authentication service (IN PROGRESS)
- Authenticated API client (IN PROGRESS)
- Cookie management system (IN PROGRESS)

---

### Phase 2: Basic Roster View (Week 2)

**Goal**: Display user's actual roster with core statistics

#### Tasks

1. **Backend: User & Roster APIs**
   - `GET /api/auth/login` - Trigger authentication
   - `GET /api/auth/status` - Check authentication status
   - `GET /api/user/profile` - Proxy to `/api/me/`
   - `GET /api/user/roster` - Fetch roster from discovered endpoint
   - Implement caching layer (5 min for bootstrap, 1 min for player data)

2. **Frontend: Data Fetching Hooks**
   - `useUserProfile()` - User profile with React Query
   - `useUserRoster()` - User roster data
   - `useBootstrapData()` - All players (cached 5 min)
   - `usePlayerSummary(id)` - Individual player details

3. **Core Calculations**
   - `calculateGamesPlayed()` - Count history where minutes > 0
   - `calculateGamesMissed()` - Count history where minutes === 0
   - `calculatePrice()` - Convert now_cost / 10
   - `calculatePointsPerGame()` - From API or calculated
   - `calculateTrueValue()` - total_points / price
   - `calculateTotalGamesThisWeek()` - Count fixtures where event === currentEvent
   - `calculateGamesLeftThisWeek()` - Count fixtures where event === currentEvent && !finished

4. **Roster View Components**
   - RosterView (main container)
   - RosterHeader (team summary)
   - PlayerStatsTable (sortable table)
   - PlayerRow (individual player row)

5. **UI Polish**
   - Loading skeletons
   - Error states with retry buttons
   - Sorting functionality (click column headers)
   - Responsive table design
   - Format numbers (price: $12.0, value: 29.2 pts/$)

**Deliverables**:
- Working roster view with 8 core stats (including weekly games)
- Real-time data from user's NBA Fantasy roster
- Responsive UI with loading/error states
- Sortable table

---

### Phase 3: Enhanced Player Analysis (Weeks 3-4)

**Goal**: Implement trend analysis, consistency metrics, injury patterns, minutes analysis, and value comparisons

#### Task 3.1: Calculation Engine

Create comprehensive calculation utilities in `utils/calculations/`:

**Trend Calculations** (`trends.ts`):
```typescript
export function calculateRollingAverage(
  history: PlayerHistory[],
  window: number = 5
): RollingAverageData

export function calculateMomentum(
  history: PlayerHistory[],
  seasonAverage: number
): 'hot' | 'cold' | 'stable'

export function calculateTrendDirection(
  history: PlayerHistory[]
): 'up' | 'down' | 'stable'
```

**Consistency Calculations** (`consistency.ts`):
```typescript
export function calculateConsistencyMetrics(
  history: PlayerHistory[]
): ConsistencyAnalysis

export function calculateFloorCeiling(
  history: PlayerHistory[]
): { floor: number; ceiling: number }
```

**Injury Analysis** (`injury.ts`):
```typescript
export function analyzeInjuryPattern(
  history: PlayerHistory[]
): InjuryPattern

export function calculateRiskLevel(
  history: PlayerHistory[]
): 'low' | 'medium' | 'high' | 'very-high'

export function findLastDNP(
  history: PlayerHistory[]
): { date: string | null; gamesAgo: number | null }
```

**Minutes Analysis** (`minutes.ts`):
```typescript
export function analyzeMinutesTrends(
  history: PlayerHistory[]
): MinutesTrend

export function calculateRoleSecurityScore(
  history: PlayerHistory[]
): number

export function categorizeMinutesGames(
  history: PlayerHistory[]
): { high: number; medium: number; limited: number }
```

**Value Analysis** (`value.ts`):
```typescript
export function calculateValueMetrics(
  player: Player,
  allPlayers: Player[],
  summary: ElementSummary
): ValueMetrics

export function getPriceTier(price: number): { tier: string; min: number; max: number }

export function compareValueInTier(
  playerId: number,
  allPlayers: Player[]
): ValueTier
```

**Visual Indicators** (`indicators.ts`):
```typescript
export function generateVisualIndicators(
  stats: EnhancedPlayerStats
): EnhancedPlayerStats['indicators']
```

**Weekly Schedule** (`schedule.ts`):
```typescript
export function calculateTotalGamesThisWeek(
  fixtures: Fixture[],
  currentEvent: number
): number

export function calculateGamesLeftThisWeek(
  fixtures: Fixture[],
  currentEvent: number
): number
```

**Key Implementation Details**:

- **Rolling Average**: Calculate average over window, compare first half to second half for trend
- **Momentum**: Compare recent 5-game avg to season avg (>15% = hot, <-15% = cold)
- **Floor/Ceiling**: 10th and 90th percentiles of fantasy points
- **Consistency Score**: 100 * (1 - coefficient_of_variation), higher = more consistent
- **DNP Pattern**: Detect isolated (single game), clustered (consecutive), or chronic (>30% missed)
- **Minutes Trend**: Compare recent 5-game avg to season avg, >10% delta = trending
- **Role Security**: Inverse of coefficient of variation for minutes
- **Value Ranking**: Sort players by pts/$ within position or price tier
- **Total Games This Week**: Count all fixtures where event matches current gameweek
- **Games Left This Week**: Count unfinished fixtures in current gameweek

#### Task 3.2: Enhanced Data Service

Update backend to calculate all new metrics:

```typescript
// backend/src/services/playerAnalysisService.ts

export class PlayerAnalysisService {
  async getEnhancedPlayerStats(
    playerId: number,
    allPlayers: Player[]
  ): Promise<EnhancedPlayerStats> {
    const player = allPlayers.find(p => p.id === playerId);
    const summary = await nbaFantasyApi.getPlayerSummary(playerId);

    // Basic stats
    const basicStats = calculatePlayerStats(player, summary);

    // Trend analysis
    const trends = {
      rollingAvg5Game: calculateRollingAverage(summary.history, 5).average,
      rollingAvg10Game: calculateRollingAverage(summary.history, 10).average,
      momentum: calculateMomentum(summary.history, basicStats.pointsPerGame),
      trendDirection: calculateTrendDirection(summary.history),
      recentForm: calculateRollingAverage(summary.history, 5).average
    };

    // Consistency metrics
    const consistency = calculateConsistencyMetrics(summary.history);

    // Injury analysis
    const injuryPattern = analyzeInjuryPattern(summary.history);
    const lastDNP = findLastDNP(summary.history);
    const injury = {
      dnpCount: injuryPattern.dnpGames.length,
      consecutiveDNPs: injuryPattern.consecutiveStreak,
      dnpPattern: injuryPattern.type,
      riskLevel: calculateRiskLevel(summary.history),
      lastDNPDate: lastDNP.date,
      gamesUntilLastDNP: lastDNP.gamesAgo
    };

    // Minutes analysis
    const minutesTrend = analyzeMinutesTrends(summary.history);
    const minutesCategorized = categorizeMinutesGames(summary.history);
    const minutes = {
      avgMinutesPlayed: minutesTrend.seasonAvg,
      recentMinutesAvg: minutesTrend.recentAvg,
      minutesTrend: minutesTrend.direction,
      roleSecurityScore: calculateRoleSecurityScore(summary.history),
      highMinutesGames: minutesCategorized.high,
      limitedMinutesGames: minutesCategorized.limited
    };

    // Value metrics
    const value = calculateValueMetrics(player, allPlayers, summary);

    // Visual indicators
    const indicators = generateVisualIndicators({
      ...basicStats,
      trends,
      consistency,
      injury,
      minutes,
      value
    } as EnhancedPlayerStats);

    return {
      ...basicStats,
      trends,
      consistency,
      injury,
      minutes,
      value,
      indicators
    };
  }
}
```

#### Task 3.3: Enhanced UI Components

Create new components for displaying enhanced metrics:

**PlayerAnalysisCard** - Main container with tabs:
```typescript
// frontend/src/components/player/PlayerAnalysisCard.tsx

<Tabs defaultValue="overview">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="trends">Trends</TabsTrigger>
    <TabsTrigger value="consistency">Consistency</TabsTrigger>
    <TabsTrigger value="availability">Availability</TabsTrigger>
    <TabsTrigger value="value">Value</TabsTrigger>
  </TabsList>

  <TabsContent value="overview">
    <OverviewTab stats={stats} />
  </TabsContent>

  <TabsContent value="trends">
    <TrendsTab stats={stats} history={history} />
  </TabsContent>

  {/* ... other tabs */}
</Tabs>
```

**TrendsTab** - Show momentum and rolling averages:
- Momentum indicator (🔥 Hot / ❄️ Cold / ➡️ Stable)
- 5-game and 10-game rolling averages
- Recent form chart (last 10 games)
- Trend direction explanation

**ConsistencyTab** - Show floor/ceiling and variance:
- Consistency score (large number with rating)
- Floor (10th percentile) and Ceiling (90th percentile)
- Range and standard deviation
- Performance distribution chart

**AvailabilityTab** - Show injury risk and DNP patterns:
- Risk level banner with injury indicator emoji
- Games played/missed/consecutive DNPs
- DNP pattern visualization (green/red bars)
- Last DNP information
- List of missed games

**ValueTab** - Show value metrics and rankings:
- Value indicator (💎 Gem / 🔥 Good / 💰 Fair / ⚠️ Overpriced)
- Points per dollar with over/undervalued %
- Position rank and price tier rank
- Value trend (improving/declining/stable)
- Price tier comparison table

#### Task 3.4: Enhanced Roster Table

Update roster table to include quick indicators:

```typescript
// frontend/src/components/roster/EnhancedRosterTable.tsx

<table>
  <thead>
    <tr>
      <th>Player</th>
      <th>Status</th>  {/* 🟢🟡🔴 */}
      <th>Value</th>   {/* 💎🔥💰⚠️ */}
      <th>Form</th>    {/* 🔥❄️➡️ */}
      <th>Total Pts</th>
      <th>PPG</th>
      <th>Price</th>
      <th>Pts/$M</th>
      <th>Total Week</th>  {/* Total games this week */}
      <th>Left Week</th>   {/* Games left this week */}
      <th>Consistency</th>  {/* 📊📈📉 + score */}
      <th>Availability</th> {/* ✅🟢🟡🟠❌ + % */}
      <th>Actions</th>
    </tr>
  </thead>
  <tbody>
    {players.map(player => (
      <EnhancedPlayerRow key={player.id} player={player} />
    ))}
  </tbody>
</table>
```

**Deliverables**:
- All calculation engines implemented
- Enhanced data service
- New UI components for each analysis type
- Enhanced roster table with indicators
- Player analysis modal/page

---

### Phase 4: Visualizations & Polish (Week 5)

**Goal**: Add charts, comparisons, filters, and optimize performance

#### Task 4.1: Visualizations

Add charts using Recharts:

**RecentFormChart** - Line chart showing last 10 games:
- Fantasy points per game (blue line)
- Season average (gray dashed line)
- Clear visualization of recent performance

**PerformanceDistributionChart** - Histogram showing point distribution:
- Buckets of fantasy point ranges
- Reference lines for floor, ceiling, and average
- Shows consistency visually

**DNPPatternVisualization** - Visual representation of missed games:
- Green bars for played games
- Red bars for DNP games
- Tooltip with minutes played
- Easy to spot patterns (isolated vs clustered)

#### Task 4.2: Comparison Features

**PlayerComparison** - Side-by-side comparison:
- Compare 2-4 players
- All key metrics in table format
- Highlight best values in each row
- Useful for deciding between players

#### Task 4.3: Search Filters

**AdvancedFilters** - Enhanced search:
- Price range slider
- Min points per dollar
- Min availability %
- Consistency level (very-consistent/consistent/any)
- Momentum filter (hot/stable/cold)
- Max injury risk level

#### Task 4.4: Performance Optimization

**EnhancedCacheService**:
- Cache calculated metrics separately (5 min TTL)
- Batch calculation for roster
- Parallel processing with Promise.all
- Memory management

**Code Splitting**:
- Lazy load player details modal
- Split by routes
- Reduce initial bundle size

#### Task 4.5: Testing

**Unit Tests**:
- All calculation functions
- Mock data for consistent testing
- Edge cases (no games played, all DNPs, etc.)

**Integration Tests**:
- API services
- Cache behavior
- Authentication flow

**E2E Tests**:
- Full roster view flow
- Player search and details
- Indicator display

**Deliverables**:
- All visualizations implemented
- Player comparison tool
- Advanced search filters
- Performance optimized
- Test coverage >80%
- Production-ready

---

## Visual Indicator System

### Emoji Legend

| Category | Indicator | Meaning | Threshold |
|----------|-----------|---------|-----------|
| **Availability** | ✅ | Very reliable | 90%+ availability |
| | 🟢 | Reliable | 75-89% availability |
| | 🟡 | Moderate concern | 60-74% availability |
| | 🟠 | High concern | 40-59% availability |
| | ❌ | Very high concern | <40% availability |
| **Consistency** | 📊 | Very consistent | Consistency score 75+ |
| | 📈 | Consistent | Consistency score 60-74 |
| | 📉 | Variable/volatile | Consistency score <60 |
| **Value** | 💎 | Undervalued gem | 20%+ below tier avg |
| | 🔥 | Good value | 10-20% below tier avg |
| | 💰 | Fair value | ±10% of tier avg |
| | ⚠️ | Overpriced | 20%+ above tier avg |
| **Trend** | 🔥 | Hot streak | Recent >15% above season |
| | ➡️ | Stable form | Within ±15% of season |
| | ❄️ | Cold streak | Recent <15% below season |
| **Injury** | 🟢 | Low risk | <15% games missed |
| | 🟡 | Medium risk | 15-30% games missed |
| | 🟠 | High risk | 30-45% games missed |
| | 🔴 | Very high risk | 45%+ games missed |

---

## Project Structure

```
nba-fantasy-scout/
├── .env                          # User credentials (existing)
├── docs/                         # Documentation
│   ├── implementation-plan.md    # This file
│   ├── additional-enhancements.md
│   ├── data-models.md
│   └── prd/
│
├── frontend/                     # React application
│   ├── src/
│   │   ├── components/
│   │   │   ├── roster/
│   │   │   │   ├── RosterView.tsx
│   │   │   │   ├── RosterHeader.tsx
│   │   │   │   ├── EnhancedRosterTable.tsx
│   │   │   │   └── EnhancedPlayerRow.tsx
│   │   │   ├── player/
│   │   │   │   ├── PlayerAnalysisCard.tsx
│   │   │   │   ├── OverviewTab.tsx
│   │   │   │   ├── TrendsTab.tsx
│   │   │   │   ├── ConsistencyTab.tsx
│   │   │   │   ├── AvailabilityTab.tsx
│   │   │   │   └── ValueTab.tsx
│   │   │   ├── charts/
│   │   │   │   ├── RecentFormChart.tsx
│   │   │   │   ├── PerformanceDistributionChart.tsx
│   │   │   │   └── DNPPatternVisualization.tsx
│   │   │   ├── search/
│   │   │   │   ├── PlayerSearch.tsx
│   │   │   │   ├── AdvancedFilters.tsx
│   │   │   │   └── SearchResults.tsx
│   │   │   ├── comparison/
│   │   │   │   └── PlayerComparison.tsx
│   │   │   └── ui/              # shadcn components
│   │   ├── hooks/
│   │   │   ├── useBootstrapData.ts
│   │   │   ├── useUserProfile.ts
│   │   │   ├── useUserRoster.ts
│   │   │   ├── usePlayerSummary.ts
│   │   │   └── useEnhancedPlayerStats.ts
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   └── nbaFantasyApi.ts
│   │   ├── types/
│   │   │   ├── player.ts
│   │   │   ├── enhanced.ts
│   │   │   └── index.ts
│   │   └── utils/
│   │       └── calculations/
│   │           ├── trends.ts
│   │           ├── consistency.ts
│   │           ├── injury.ts
│   │           ├── minutes.ts
│   │           ├── value.ts
│   │           ├── schedule.ts
│   │           └── indicators.ts
│   └── package.json
│
└── backend/                      # Node.js API
    ├── src/
    │   ├── services/
    │   │   ├── authService.ts
    │   │   ├── cookieService.ts
    │   │   ├── nbaFantasyService.ts
    │   │   ├── playerAnalysisService.ts
    │   │   └── cacheService.ts
    │   ├── controllers/
    │   │   ├── authController.ts
    │   │   ├── userController.ts
    │   │   ├── rosterController.ts
    │   │   └── playerController.ts
    │   ├── routes/
    │   │   └── index.ts
    │   └── utils/
    │       └── calculations/
    └── package.json
```

---

## Dependencies

### Frontend

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.21.0",
    "@tanstack/react-query": "^5.17.0",
    "axios": "^1.6.5",
    "date-fns": "^3.0.0",
    "recharts": "^2.10.0",
    "tailwindcss": "^3.4.0",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-tabs": "^1.0.4",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "lucide-react": "^0.307.0",
    "tailwind-merge": "^2.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.47",
    "@types/react-dom": "^18.2.18",
    "@vitejs/plugin-react": "^4.2.1",
    "typescript": "^5.3.3",
    "vite": "^5.0.11",
    "vitest": "^1.2.0"
  }
}
```

### Backend

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "axios": "^1.6.5",
    "puppeteer": "^21.7.0",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "helmet": "^7.1.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/node": "^20.10.7",
    "@types/cors": "^2.8.17",
    "typescript": "^5.3.3",
    "ts-node": "^10.9.2",
    "nodemon": "^3.0.2"
  }
}
```

---

## Gap Analysis vs Holmgren Example

### ✅ Features Covered by Plan

1. **Availability Analysis**
   - Games played/missed calculation
   - DNP pattern detection (isolated/clustered/chronic)
   - Consecutive DNPs tracking
   - Availability percentage
   - Risk level indicators

2. **Performance Consistency**
   - Floor/ceiling metrics (10th/90th percentile)
   - Variance and standard deviation
   - Consistency scoring (0-100)
   - Best/worst/average calculations

3. **Minutes Analysis**
   - Average minutes when playing
   - Recent vs season comparison
   - Minutes trend detection (increasing/decreasing/stable)
   - Role security scoring
   - High/limited minutes game categorization

4. **Value Metrics**
   - Points per dollar calculation
   - Position-based rankings
   - Price tier comparisons
   - Under/overvalued analysis

5. **Trend Analysis**
   - Rolling averages (5/10 game windows)
   - Hot/cold streak detection
   - Momentum indicators
   - Trend direction

6. **Visual Indicators**
   - Emoji system for quick scanning (🔥❄️📊💎🟢🟡🔴)
   - Status badges
   - Color coding

### ⚠️ Features from Holmgren NOT in Plan

1. **Upcoming Fixtures Display**
   - Next 10 games listing
   - Fixture difficulty ratings
   - Home vs away balance
   - **Reason**: Excluded from scope (no matchup/schedule analysis)

2. **Opponent-Specific Performance**
   - Performance vs specific teams
   - Home vs away splits
   - **Reason**: Excluded from scope

3. **Historical Seasons Data**
   - Previous season stats
   - Multi-year trends
   - **Reason**: Focused on current season only

4. **Ownership & Transfer Data**
   - % ownership
   - Transfer trends
   - Net transfers
   - **Reason**: Not essential for player analysis (can add later)

5. **Dream Team Tracking**
   - Dream team appearances
   - Week-by-week best performers
   - **Reason**: Low priority

6. **Current Week Status**
   - Deadline information
   - Event-specific performance
   - **Reason**: Can be added later

7. **Recommendation Engine**
   - "Should you pick?" analysis
   - Strategy suggestions
   - Strengths/weaknesses summary
   - **Reason**: Requires more sophisticated logic (future enhancement)

### 🆕 Features in Plan NOT in Holmgren

1. **Consistency Scoring**
   - Numerical consistency score (0-100)
   - Consistency rating (very-consistent/consistent/variable/volatile)

2. **Role Security Metrics**
   - Role security score based on minutes consistency
   - Minutes categorization (high/medium/limited)

3. **Value Trend Over Time**
   - Improving/declining/stable value trends

4. **Player Comparison Tool**
   - Side-by-side player comparison

5. **Advanced Search Filters**
   - Filter by consistency, momentum, risk level, value

6. **Interactive Charts**
   - Recent form line chart
   - Performance distribution histogram
   - DNP pattern visualization

---

## Priority Recommendations

### Must Add (Priority 1)

1. **Game-by-Game Performance Table**
   - Shows: Date, opponent, minutes, fantasy points
   - Highlights: DNPs, career highs
   - **Effort**: 2-3 days

2. **Performance Summary Stats**
   - Best/worst/average for key metrics
   - Similar to Holmgren's breakdown
   - **Effort**: 1 day

3. **Strengths/Weaknesses Section**
   - Auto-generated pros/cons based on metrics
   - **Effort**: 2-3 days

### Should Add (Priority 2)

4. **Recent Form Summary**
   - "Last 5 games" text summary
   - **Effort**: 1 day

5. **Risk Assessment Banner**
   - Human-readable injury risk explanation
   - **Effort**: 1 day

6. **Home vs Away Stats**
   - Performance split by location
   - **Effort**: 1 day

### Nice to Have (Priority 3)

7. **Upcoming Fixtures List**
   - Show next 5-10 games (no difficulty analysis)
   - **Effort**: 1 day

8. **Ownership Data Display**
   - Show % selected by, transfers
   - **Effort**: <1 day (already in API)

9. **Historical Context**
   - Previous season totals
   - **Effort**: 2-3 days

---

## Implementation Timeline

### Week 1: Authentication & Setup (Phase 1)
- Days 1-2: Project setup, dependencies
- Days 3-4: Endpoint discovery with Puppeteer
- Day 5: Authentication service implementation

### Week 2: Basic Roster (Phase 2)
- Days 1-2: Backend APIs (user, roster)
- Days 3-4: Frontend components (roster table)
- Day 5: Testing and polish

### Week 3: Calculation Engine (Phase 3.1-3.2)
- Day 1: Trend calculations (rolling avg, momentum)
- Day 2: Consistency calculations (floor/ceiling, variance)
- Day 3: Injury pattern analysis
- Day 4: Minutes and value calculations
- Day 5: Visual indicators and integration

### Week 4: Enhanced UI (Phase 3.3-3.4)
- Days 1-2: Player analysis card with tabs
- Day 3: Enhanced roster table with indicators
- Days 4-5: Tab components (trends, consistency, availability, value)

### Week 5: Visualizations & Polish (Phase 4)
- Days 1-2: Charts (form, distribution, DNP pattern)
- Day 3: Comparison tools and advanced filters
- Day 4: Performance optimization and caching
- Day 5: Testing and bug fixes

### Week 6: Recommendations (Optional)
- Add Priority 1-2 features from gap analysis
- Final testing and documentation

---

## Testing Strategy

### Unit Tests

```typescript
// Example: calculations/trends.test.ts

describe('Trend Calculations', () => {
  test('calculateRollingAverage returns correct 5-game average', () => {
    const history = mockHistory([30, 35, 40, 45, 50]);
    const result = calculateRollingAverage(history, 5);
    expect(result.average).toBe(40);
    expect(result.trend).toBe('up'); // 37.5 -> 42.5
  });

  test('calculateMomentum detects hot streak', () => {
    const history = mockHistory([20, 25, 30, 45, 50]);
    const momentum = calculateMomentum(history, 30);
    expect(momentum).toBe('hot'); // 37.5 > 30 * 1.15
  });

  test('calculateTrendDirection detects upward trend', () => {
    const history = mockHistory([20, 25, 22, 35, 40, 45]);
    const direction = calculateTrendDirection(history);
    expect(direction).toBe('up'); // 40 > 22.3 * 1.1
  });
});

describe('Consistency Calculations', () => {
  test('calculateConsistencyMetrics returns correct floor/ceiling', () => {
    const history = mockHistory([10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
    const result = calculateConsistencyMetrics(history);
    expect(result.floor).toBeCloseTo(19, 0); // 10th percentile
    expect(result.ceiling).toBeCloseTo(91, 0); // 90th percentile
  });

  test('consistencyScore is higher for consistent players', () => {
    const consistentHistory = mockHistory([30, 32, 31, 29, 30]);
    const volatileHistory = mockHistory([10, 50, 15, 45, 20]);

    const consistent = calculateConsistencyMetrics(consistentHistory);
    const volatile = calculateConsistencyMetrics(volatileHistory);

    expect(consistent.score).toBeGreaterThan(volatile.score);
  });
});

describe('Injury Pattern Detection', () => {
  test('detects isolated DNPs', () => {
    const history = mockHistoryWithMinutes([30, 35, 0, 32, 31, 28, 33, 0, 30, 29]);
    const pattern = analyzeInjuryPattern(history);
    expect(pattern.type).toBe('isolated');
    expect(pattern.dnpGames).toEqual([2, 7]);
  });

  test('detects clustered DNPs', () => {
    const history = mockHistoryWithMinutes([30, 35, 0, 0, 0, 32, 31, 28, 33, 30]);
    const pattern = analyzeInjuryPattern(history);
    expect(pattern.type).toBe('clustered');
    expect(pattern.consecutiveStreak).toBe(3);
  });

  test('detects chronic absences', () => {
    const history = mockHistoryWithMinutes([30, 0, 28, 0, 32, 0, 29, 0, 31, 0]);
    const pattern = analyzeInjuryPattern(history);
    expect(pattern.type).toBe('chronic');
    expect(pattern.dnpGames.length).toBe(5); // 50% of games
  });
});
```

### Integration Tests

- API proxy endpoints return correct data
- Cache respects TTL
- Enhanced stats calculated correctly
- Error handling works

### E2E Tests

- User can view roster with all indicators
- User can click player to see detailed analysis
- Charts render correctly
- Search filters work

---

## Success Metrics

### Technical
- Enhanced calculations complete in <100ms per player
- Roster with 15 players loads in <5s
- Chart rendering <500ms
- Memory usage <200MB for typical session
- Test coverage >80%

### User Experience
- Visual indicators immediately understandable
- Trend analysis actionable
- Injury risk clear and accurate
- Value comparisons helpful for decisions
- No confusion about player reliability

---

## Risk Factors & Mitigation

### ~~Risk 1: Roster Endpoint Discovery~~ ✅ RESOLVED
**Risk**: The roster endpoint may not exist or may be hard to find

**Resolution**:
- ✅ Endpoint successfully discovered: `/api/my-team/{team_id}/`
- ✅ Response structure fully documented in [docs/discovered-endpoints.md](discovered-endpoints.md)
- ✅ Authentication flow confirmed working
- ✅ Data mapping examples provided

### Risk 2: Calculation Performance
**Risk**: Calculating enhanced stats for 15 players may be slow

**Mitigation**:
- Aggressive caching (5 min for calculated metrics)
- Batch processing with Promise.all
- Web workers for heavy calculations

### Risk 3: Puppeteer Reliability
**Risk**: Headless browsers can be resource-intensive

**Mitigation**:
- Lightweight mode (disable images, CSS)
- Implement retry logic
- Monitor resource usage

### Risk 4: API Changes
**Risk**: Undocumented API may change without notice

**Mitigation**:
- Version API client
- Monitor for breaking changes
- Log all responses

---

## Deployment

### Environment Variables

**Backend `.env`**:
```env
# NBA Fantasy Credentials
USERNAME=dima.g17@gmail.com
PASSWORD=TeamDuncan!2

# Server Config
PORT=3001
NODE_ENV=production

# API Config
NBA_API_BASE_URL=https://en.nbafantasy.nba.com/api

# Cache TTL (milliseconds)
CACHE_TTL_BOOTSTRAP=300000
CACHE_TTL_PLAYER=60000
CACHE_TTL_CALCULATIONS=300000

# CORS
CORS_ORIGIN=http://localhost:5173
```

**Frontend `.env`**:
```env
VITE_API_URL=http://localhost:3001
```

### Hosting Options

**Recommended Stack**:
- Frontend: Vercel
- Backend: Railway (supports Puppeteer)

---

## Next Steps

### Immediate Actions

1. **Set up development environment**
   - Install Node.js, npm
   - Install Puppeteer

2. **Initialize projects**
   ```bash
   # Frontend
   npm create vite@latest frontend -- --template react-ts
   cd frontend && npm install

   # Backend
   mkdir backend && cd backend
   npm init -y
   npm install express puppeteer axios cors dotenv
   npm install -D typescript @types/express @types/node ts-node nodemon
   ```

3. **Create endpoint discovery script**
   ```bash
   cd backend
   touch src/scripts/discoverEndpoints.ts
   ```

4. **Run discovery and document findings**

### Week 1 Checkpoint
- ✅ Roster endpoint discovered and documented
- ✅ Authentication flow confirmed
- ✅ Data structure mapped and examples provided
- 🔄 Authentication service implementation (NEXT)
- 🔄 Basic API proxy functioning (NEXT)

---

**Document End**
