# NBA Fantasy Data Models

This document describes all data structures returned by the NBA Fantasy API endpoints.

## Table of Contents

- [Bootstrap Static Data](#bootstrap-static-data)
  - [Element (Player)](#element-player)
  - [Team](#team)
  - [Event](#event)
  - [Element Type](#element-type)
  - [Chip](#chip)
  - [Phase](#phase)
  - [Game Settings](#game-settings)
- [Fixtures](#fixtures)
  - [Fixture](#fixture)
  - [Fixture Stats](#fixture-stats)
- [Element Summary](#element-summary)
  - [Player Fixture](#player-fixture)
  - [Player History](#player-history)
- [User Profile](#user-profile)
  - [Player Profile](#player-profile)

---

## Bootstrap Static Data

Data structure returned by `/api/bootstrap-static/`

### Root Object

```typescript
interface BootstrapStatic {
  chips: Chip[];
  events: Event[];
  elements: Element[];
  teams: Team[];
  element_types: ElementType[];
  game_settings: GameSettings;
  phases: Phase[];
  total_players: number;
}
```

---

### Element (Player)

Represents an NBA player in the fantasy game.

```typescript
interface Element {
  // Identification
  id: number; // Unique player ID (use across all APIs)
  code: number; // NBA player code (for photos)
  photo: string; // Photo filename (e.g., "1628983.png")

  // Personal Information
  first_name: string; // First name
  second_name: string; // Last name
  web_name: string; // Display name
  squad_number: number | null; // Jersey number (often null)

  // Team and Position
  team: number; // Team ID (references Team.id)
  team_code: number; // Team code
  element_type: number; // Position type (1=BC, 2=FC)

  // Pricing
  now_cost: number; // Current price in tenths (600 = $60.0)
  cost_change_start: number; // Price change since season start
  cost_change_event: number; // Price change since last event
  cost_change_start_fall: number;
  cost_change_event_fall: number;
  now_cost_rank: number; // Price rank among all players
  now_cost_rank_type: number; // Price rank within position

  // Availability
  status: string; // 'a'=available, 'd'=doubtful, 'i'=injured, 'u'=unavailable
  news: string; // Injury/availability news
  chance_of_playing_this_round: number | null; // Percentage (0-100)
  chance_of_playing_next_round: number | null; // Percentage (0-100)

  // Performance - Season Totals
  total_points: number; // Total fantasy points this season
  event_points: number; // Points in current/last event
  points_per_game: string; // Average points per game (as string)

  // Performance - Form and Rankings
  form: string; // Recent form rating (as string)
  form_rank: number; // Form rank among all players
  form_rank_type: number; // Form rank within position
  value_form: string; // Value based on form
  value_season: string; // Value based on season performance

  // Performance - Statistics
  minutes: number; // Total minutes played
  goals_scored: number; // Basketball points scored (not fantasy)
  assists: number; // Total assistses started

  // Ownership and Transfers
  selected_by_percent: string; // Ownership percentage
  selected_rank: number; // Ownership rank among all players
  selected_rank_type: number; // Ownership rank within position
  transfers_in: number; // Total transfers in
  transfers_out: number; // Total transfers out
  transfers_in_event: number; // Transfers in this event
  transfers_out_event: number; // Transfers out this event
  loans_in: number; // (Usually 0)
  loans_out: number; // (Usually 0)
  loaned_in: number; // (Usually 0)
  loaned_out: number; // (Usually 0)

  // Expected Points (often null)
  ep_this: number | null; // Expected points this gameweek
  ep_next: number | null; // Expected points next gameweek

  // Special
  special: boolean; // Special/featured player
  points_per_game_rank: number; // PPG rank among all players
  points_per_game_rank_type: number; // PPG rank within position
}
```

#### Field Notes

**Pricing**

- All prices are in tenths: `600` represents `$60.0`
- Multiply by `0.1` for display: `now_cost * 0.1`

**Status Values**

- `a` = Available (healthy)
- `d` = Doubtful (questionable)
- `i` = Injured (out)
- `u` = Unavailable (other reasons)
- `s` = Suspended
- `n` = Not in squad

**String vs Number**

- Some numeric values are strings: `form`, `points_per_game`, `influence`, etc.
- Convert to number when doing calculations: `parseFloat(element.form)`

**Element Type**

- `1` = Back Court (Guards)
- `2` = Front Court (Forwards/Centers)

**NBA-Specific**

- `goals_scored` actually represents basketball points scored (not fantasy points)
- Many soccer-specific fields are 0 or empty (clean_sheets, saves, yellow_cards, etc.)

---

### Team

Represents an NBA team.

```typescript
interface Team {
  // Identification
  id: number; // Unique team ID
  code: number; // Team code
  name: string; // Full team name (e.g., "Atlanta")
  short_name: string; // Abbreviation (e.g., "ATL")
  pulse_id: number; // Used for team logos on CDN

  // Record
  played: number; // Games played
  win: number; // Wins
  loss: number; // Losses
  draw: number; // Draws (usually 0 for NBA)
  points: number; // League points
  position: number; // League position/rank

  // Strength Ratings (scale ~1000-1200)
  strength: number; // Overall strength rating
  strength_overall_home: number; // Home strength
  strength_overall_away: number; // Away strength
  strength_attack_home: number; // Home attack rating
  strength_attack_away: number; // Away attack rating
  strength_defence_home: number; // Home defense rating
  strength_defence_away: number; // Away defense rating

  // Status
  unavailable: boolean; // Whether team is unavailable
  team_division: number | null; // Division (often null)
  form: string | null; // Recent form
}
```

#### Team ID to Name Mapping (Common Examples)

| ID  | Short Name | Full Name     |
| --- | ---------- | ------------- |
| 1   | ATL        | Atlanta       |
| 2   | BOS        | Boston        |
| 3   | BRO        | Brooklyn      |
| 4   | CHA        | Charlotte     |
| 5   | CHI        | Chicago       |
| 6   | CLE        | Cleveland     |
| 7   | DAL        | Dallas        |
| 8   | DEN        | Denver        |
| 9   | DET        | Detroit       |
| 10  | GSW        | Golden State  |
| 18  | OKC        | Oklahoma City |
| 21  | POR        | Portland      |

_Full mapping available in bootstrap-static response_

---

### Event

Represents a gameweek or game day.

```typescript
interface Event {
  // Identification
  id: number; // Unique event ID
  name: string; // Display name (e.g., "Gameweek 1 - Day 1")

  // Timing
  deadline_time: string; // ISO 8601 timestamp
  deadline_time_epoch: number; // Unix timestamp
  deadline_time_game_offset: number;

  // Status
  is_previous: boolean; // Is this a past event
  is_current: boolean; // Is this the current event
  is_next: boolean; // Is this the next event
  finished: boolean; // Has the event finished
  data_checked: boolean; // Has data been verified

  // Statistics
  average_entry_score: number; // Average fantasy points scored
  highest_score: number; // Highest individual score
  highest_scoring_entry: number; // Entry ID with highest score

  // Top Performers
  most_selected: number; // Player ID most selected
  most_transferred_in: number; // Player ID most transferred in
  most_captained: number; // Player ID most captained
  most_vice_captained: number; // Player ID most vice-captained
  top_element: number; // Highest scoring player ID
  top_element_info: {
    id: number; // Player ID
    points: number; // Points scored
  };

  // Activity
  transfers_made: number; // Total transfers made by all users

  // Leagues
  cup_leagues_created: boolean;
  h2h_ko_matches_created: boolean;
}
```

#### Event Workflow

1. **Upcoming**: `is_next: true`, `finished: false`

   - Users can make transfers
   - Deadline approaching

2. **Current**: `is_current: true`, `finished: false`

   - Games in progress
   - Deadline passed

3. **Finished**: `finished: true`, `data_checked: true`

   - All games complete
   - Statistics finalized

4. **Past**: `is_previous: true`
   - Historical event

---

### Element Type

Represents a player position type.

```typescript
interface ElementType {
  // Identification
  id: number; // 1 or 2

  // Names
  plural_name: string; // "Back Court" or "Front Court"
  plural_name_short: string; // "BC" or "FC"
  singular_name: string; // "Back Court" or "Front Court"
  singular_name_short: string; // "BC" or "FC"

  // Squad Requirements
  squad_select: number; // How many to select (3 for BC, 5 for FC)
  squad_min_select: number | null; // Minimum to select
  squad_max_select: number | null; // Maximum to select
  squad_min_play: number; // Minimum to play (1 for BC, 2 for FC)
  squad_max_play: number; // Maximum to play (3 for BC, 5 for FC)

  // Configuration
  ui_shirt_specific: boolean; // Use position-specific shirt graphics
  sub_positions_locked: any[]; // Sub-position restrictions
  element_count: number; // Total players in this position
}
```

#### Position Types

**Back Court (BC)** - ID: 1

- Guards (Point Guard, Shooting Guard)
- Select 3 for squad
- Play 1-3 per gameweek
- ~222 players

**Front Court (FC)** - ID: 2

- Forwards and Centers (SF, PF, C)
- Select 5 for squad
- Play 2-5 per gameweek
- ~308 players

---

### Chip

Represents a fantasy game power-up.

```typescript
interface Chip {
  // Identification
  chip_type: string; // Unique chip identifier
  name: string; // Display name

  // Availability
  number: number; // How many times it can be used
  start_event: number | null; // First event it's available
  stop_event: number | null; // Last event it's available

  // Status
  is_pending: boolean; // Is it queued for use
}
```

#### Common Chip Types

- **bboost** (Bench Boost): Points from bench players count
- **3xc** (Triple Captain): Captain points count triple instead of double
- **wildcard**: Free unlimited transfers
- **freehit**: Make transfers for one event only, then revert

---

### Phase

Represents a game phase (multi-event period).

```typescript
interface Phase {
  id: number; // Unique phase ID
  name: string; // Display name (e.g., "Phase 4")
  start_event: number; // First event in this phase
  stop_event: number; // Last event in this phase
}
```

Phases are used to group events and filter fixtures:

```
GET /api/fixtures/?phase=4
```

---

### Game Settings

Global fantasy game configuration.

```typescript
interface GameSettings {
  // Squad Settings
  squad_squadplay: number; // Players per gameweek (10)
  squad_squadsize: number; // Total squad size (10)
  squad_team_limit: number; // Max players per NBA team (5)
  squad_total_spend: number; // Budget in tenths (1000 = $100.0)

  // Transfer Settings
  transfers_cap: number | null; // Max transfers (null = unlimited)
  transfers_sell_on_fee: number; // Selling fee percentage (0.0 = none)

  // UI Settings
  ui_currency_multiplier: number; // Display multiplier (10)
  ui_use_special_shirts: boolean; // Use special graphics
  ui_special_shirt_exclusions: any[]; // Special shirt exceptions

  // Statistics
  stats_form_days: number; // Days for form calculation (30)

  // System
  timezone: string; // API timezone ("UTC")

  // Featured
  featured_entries: any[]; // Featured fantasy teams
  percentile_ranks: any[]; // Rank percentiles

  // Total
  total_players: number; // Total registered users
}
```

#### Key Rules from Settings

**Squad Composition**

- Total: 10 players (`squad_squadsize`)
- Active per gameweek: 5 players (`squad_squadplay`)
- Budget: $100.0 (`squad_total_spend / 100`)
- Max per NBA team: 5 players (`squad_team_limit`)

**Pricing Display**

- API values are in tenths
- Multiply by `ui_currency_multiplier / 100` for display
- Example: `600 * 10 / 100 = 60.0` → `$60.0`

**Transfers**

- No selling fee (`transfers_sell_on_fee: 0.0`)
- Unlimited transfers with chips

---

## Fixtures

Data structure returned by `/api/fixtures/`

### Fixture

Represents an NBA game with results and statistics.

```typescript
interface Fixture {
  // Identification
  id: number; // Unique fixture ID
  code: number; // NBA game code
  pulse_id: number; // NBA game ID
  event: number; // Event/gameweek ID

  // Teams
  team_h: number; // Home team ID
  team_a: number; // Away team ID
  team_h_score: number | null; // Home team score (null if not started)
  team_a_score: number | null; // Away team score (null if not started)
  team_h_difficulty: number; // Home team difficulty (1-5)
  team_a_difficulty: number; // Away team difficulty (1-5)

  // Timing
  kickoff_time: string; // ISO 8601 timestamp
  provisional_start_time: boolean; // Is start time provisional

  // Status
  started: boolean; // Has game started
  finished: boolean; // Has game finished
  minutes: number; // Minutes played (48 when complete)

  // Venue
  arena_name: string; // Stadium name
  arena_city: string; // City
  arena_state: string; // State/province

  // Statistics
  stats: FixtureStats[]; // Per-player statistics
}
```

---

### Fixture Stats

Player statistics within a fixture.

```typescript
interface FixtureStats {
  identifier: string; // Stat type
  a: FixtureStatValue[]; // Away team player stats
  h: FixtureStatValue[]; // Home team player stats
}

interface FixtureStatValue {
  element: number; // Player ID
  value: number; // Stat value
}
```

#### Stat Identifiers

| Identifier      | Description              |
| --------------- | ------------------------ |
| `points_scored` | Basketball points scored |
| `assists`       | Assists                  |
| `rebounds`      | Total rebounds           |
| `blocks`        | Blocks                   |
| `steals`        | Steals                   |
| `minutes`       | Minutes played           |

#### Example Stats Structure

```json
{
  "stats": [
    {
      "identifier": "points_scored",
      "a": [
        { "element": 357, "value": 25 },
        { "element": 349, "value": 19 }
      ],
      "h": [
        { "element": 45, "value": 25 },
        { "element": 58, "value": 23 }
      ]
    },
    {
      "identifier": "assists",
      "a": [
        { "element": 349, "value": 6 },
        { "element": 357, "value": 5 }
      ],
      "h": [
        { "element": 45, "value": 11 },
        { "element": 43, "value": 6 }
      ]
    }
  ]
}
```

**Notes**:

- Only players with positive values appear in stats
- `element` references `Element.id` from bootstrap data
- Stats arrays can be different lengths for each team

---

## Element Summary

Data structure returned by `/api/element-summary/{id}/`

### Root Object

```typescript
interface ElementSummary {
  fixtures: PlayerFixture[]; // Upcoming fixtures
  history: PlayerHistory[]; // Current season history
  history_past: PlayerHistory[]; // Previous seasons (often empty)
}
```

---

### Player Fixture

Upcoming fixture for a specific player.

```typescript
interface PlayerFixture {
  // Identification
  id: number; // Fixture ID
  code: number; // NBA game code
  event: number; // Event/gameweek number
  event_name: string; // Event display name

  // Teams
  team_h: number; // Home team ID
  team_a: number; // Away team ID
  team_h_score: number | null; // Home score (null for upcoming)
  team_a_score: number | null; // Away score (null for upcoming)

  // Player Context
  is_home: boolean; // Is player's team at home
  difficulty: number; // Fixture difficulty (1-5)

  // Timing
  kickoff_time: string; // ISO 8601 timestamp
  provisional_start_time: boolean;

  // Status
  finished: boolean; // Has fixture finished
  minutes: number; // Minutes played (0 for upcoming)
}
```

**Difficulty Scale**:

- `1` = Very Easy
- `2` = Easy
- `3` = Medium
- `4` = Hard
- `5` = Very Hard

---

### Player History

Historical performance for a player in a specific game.

```typescript
interface PlayerHistory {
  // Identification
  element: number; // Player ID
  fixture: number; // Fixture ID
  round: number; // Event/gameweek number

  // Context
  opponent_team: number; // Opponent team ID
  was_home: boolean; // Was player at home
  kickoff_time: string; // ISO 8601 timestamp
  team_h_score: number; // Home team score
  team_a_score: number; // Away team score

  // Fantasy Performance
  total_points: number; // Fantasy points earned
  value: number; // Player's price at the time

  // Game Statistics
  minutes: number; // Minutes played
  goals_scored: number; // Basketball points scored
  assists: number; // Assists
  starts: number; // Started game (1) or bench (0)

  // Additional Stats (often 0 for NBA)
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

  // Advanced Metrics
  influence: string;
  creativity: string;
  threat: string;
  ict_index: string;
  expected_goals: string;
  expected_assists: string;
  expected_goal_involvements: string;
  expected_goals_conceded: string;

  // Ownership and Transfers
  selected: number; // Number of users who owned player
  transfers_in: number;
  transfers_out: number;
  transfers_balance: number; // Net transfers (in - out)
}
```

**Calculating Averages**:

```typescript
// Average fantasy points per game
const avgPoints =
  history.reduce((sum, game) => sum + game.total_points, 0) / history.length;

// Average minutes per game
const avgMinutes =
  history.reduce((sum, game) => sum + game.minutes, 0) / history.length;

// Home vs Away performance
const homeGames = history.filter((h) => h.was_home);
const awayGames = history.filter((h) => !h.was_home);
```

---

## User Profile

Data structure returned by `/api/me/`

### Root Object

```typescript
interface UserProfile {
  player: PlayerProfile | null; // User's fantasy team (null if not authenticated)
  watched: number[]; // Array of watched player IDs
}
```

---

### Player Profile

The user's fantasy team profile.

```typescript
interface PlayerProfile {
  // Identification
  id: number; // Fantasy team ID
  name: string; // Fantasy team name
  name_change_blocked: boolean; // Can user change name

  // Personal Information
  player_first_name: string;
  player_last_name: string;

  // Region
  player_region_id: number;
  player_region_name: string; // e.g., "USA"
  player_region_iso_code_short: string; // e.g., "US"
  player_region_iso_code_long: string; // e.g., "USA"

  // Participation
  joined_time: string; // ISO 8601 timestamp
  started_event: number; // Event user started in
  favourite_team: number; // Favorite NBA team ID
  current_event: number; // Current active event

  // Performance - Overall
  summary_overall_points: number; // Total points this season
  summary_overall_rank: number; // Overall rank position

  // Performance - Current Event
  summary_event_points: number; // Points in current/last event
  summary_event_rank: number | null; // Rank in current/last event

  // Team Management
  last_deadline_bank: number; // Remaining budget in tenths
  last_deadline_value: number; // Total team value in tenths
  last_deadline_total_transfers: number; // Total transfers made

  // Leagues
  leagues: {
    classic: League[]; // Classic scoring leagues
    h2h: League[]; // Head-to-head leagues
    cup: CupStatus; // Cup competition status
  };

  // Customization
  kit: string | null; // Custom kit/jersey (if any)
}

interface League {
  id: number; // League ID
  name: string; // League name
  short_name: string; // Abbreviated name
  created: string; // ISO 8601 timestamp
  closed: boolean; // Is league closed
  rank: number | null; // User's rank in league
  max_entries: number | null; // Max league size
  league_type: string; // "s" = standard, "x" = classic
  scoring: string; // "c" = classic, "h" = H2H
  admin_entry: number | null; // League admin's entry ID
  start_event: number; // Event league started
  entry_can_leave: boolean; // Can user leave
  entry_can_admin: boolean; // Can user admin
  entry_can_invite: boolean; // Can user invite
  has_cup: boolean; // Has cup competition
  cup_league: number | null; // Cup league ID
  cup_qualified: boolean | null; // Qualified for cup
}

interface CupStatus {
  matches: any[]; // Cup matches
  status: CupStatusInfo; // Cup status
  cup_league: number | null; // Cup league ID
}

interface CupStatusInfo {
  qualification_event: number | null;
  qualification_numbers: number | null;
  qualification_rank: number | null;
  qualification_state: string | null;
}
```

#### Budget Display

```typescript
// Convert to display currency
const budget = player.last_deadline_bank / 10; // $5.0 from 50
const teamValue = player.last_deadline_value / 10; // $595.0 from 5950

console.log(`Budget: $${budget.toFixed(1)}`);
console.log(`Team Value: $${teamValue.toFixed(1)}`);
```

---

## Type Conversions

### String to Number Fields

Many fields are strings that should be converted for calculations:

```typescript
// Element fields
const form = parseFloat(element.form);
const ppg = parseFloat(element.points_per_game);
const influence = parseFloat(element.influence);
const creativity = parseFloat(element.creativity);
const threat = parseFloat(element.threat);
const ictIndex = parseFloat(element.ict_index);

// Player history fields
const histInfluence = parseFloat(history.influence);
const histCreativity = parseFloat(history.creativity);
```

### Price Conversions

```typescript
// API uses tenths
const priceInTenths = 600;
const displayPrice = priceInTenths / 10; // 60.0
const formatted = `$${displayPrice.toFixed(1)}`; // "$60.0"

// Budget calculation
const totalBudget = 6000; // from game_settings.squad_total_spend
const budgetDisplay = totalBudget / 10; // 600.0 → $600.0
```

### Date/Time Conversions

```typescript
// ISO 8601 strings
const deadlineStr = "2025-10-21T23:00:00Z";
const deadline = new Date(deadlineStr);

// Unix timestamp
const epochTime = 1729548000;
const date = new Date(epochTime * 1000);

// Format for display
const formatted = deadline.toLocaleString("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});
```

---

## Common Queries

### Find Player by Name

```typescript
const bootstrap = await getBootstrapData();
const player = bootstrap.elements.find(
  (el) =>
    el.web_name.toLowerCase().includes("alexander") ||
    el.second_name.toLowerCase().includes("alexander")
);
```

### Get Team Name from ID

```typescript
const team = bootstrap.teams.find((t) => t.id === teamId);
console.log(team.name); // "Oklahoma City"
console.log(team.short_name); // "OKC"
```

### Filter Players by Position

```typescript
// Back Court only
const guards = bootstrap.elements.filter((el) => el.element_type === 1);

// Front Court only
const forwards = bootstrap.elements.filter((el) => el.element_type === 2);
```

### Sort Players by Price

```typescript
// Most expensive first
const byPrice = [...bootstrap.elements].sort((a, b) => b.now_cost - a.now_cost);

// Best value (points per cost)
const byValue = [...bootstrap.elements].sort((a, b) => {
  const valueA = a.total_points / a.now_cost;
  const valueB = b.total_points / b.now_cost;
  return valueB - valueA;
});
```

### Get Current Gameweek

```typescript
const currentEvent = bootstrap.events.find((e) => e.is_current);
if (!currentEvent) {
  // If no current event, check for next upcoming
  const nextEvent = bootstrap.events.find((e) => e.is_next);
}
```

### Calculate Player Form

```typescript
const summary = await getPlayerSummary(playerId);

// Last 5 games average
const last5 = summary.history.slice(-5);
const avgLast5 =
  last5.reduce((sum, h) => sum + h.total_points, 0) / last5.length;

// Home vs Away splits
const homeGames = summary.history.filter((h) => h.was_home);
const awayGames = summary.history.filter((h) => !h.was_home);
const homeAvg =
  homeGames.reduce((s, h) => s + h.total_points, 0) / homeGames.length;
const awayAvg =
  awayGames.reduce((s, h) => s + h.total_points, 0) / awayGames.length;
```

### Build Squad with Constraints

```typescript
const constraints = {
  maxBudget: 6000, // $600.0
  squadSize: 8,
  maxPerTeam: 4,
  backCourtSelect: 3,
  frontCourtSelect: 5,
};

function validateSquad(playerIds: number[]): boolean {
  const players = playerIds.map((id) =>
    bootstrap.elements.find((el) => el.id === id)
  );

  // Check total cost
  const totalCost = players.reduce((sum, p) => sum + p.now_cost, 0);
  if (totalCost > constraints.maxBudget) return false;

  // Check squad size
  if (players.length !== constraints.squadSize) return false;

  // Check positions
  const bc = players.filter((p) => p.element_type === 1);
  const fc = players.filter((p) => p.element_type === 2);
  if (bc.length !== constraints.backCourtSelect) return false;
  if (fc.length !== constraints.frontCourtSelect) return false;

  // Check max per team
  const teamCounts = {};
  players.forEach((p) => {
    teamCounts[p.team] = (teamCounts[p.team] || 0) + 1;
    if (teamCounts[p.team] > constraints.maxPerTeam) return false;
  });

  return true;
}
```

---

## Null Safety

Many fields can be `null`. Always check before using:

```typescript
// Chance of playing
if (element.chance_of_playing_this_round !== null) {
  console.log(`${element.chance_of_playing_this_round}% chance`);
}

// Expected points
const ep = element.ep_this ?? 0; // Use 0 if null

// Team scores (upcoming fixtures)
if (fixture.team_h_score !== null) {
  console.log(`${fixture.team_h_score} - ${fixture.team_a_score}`);
} else {
  console.log("Not yet played");
}
```

---

_Data Models for NBA Fantasy API_
_Last updated: 2025-11-08_
_Version: 1.0_
