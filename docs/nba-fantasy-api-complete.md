# NBA Fantasy API - Complete Endpoint Documentation

## Overview

This document provides comprehensive documentation of all NBA Fantasy API endpoints, including newly discovered endpoints beyond the basic documentation. All endpoints have been validated with real data.

**Base URL:** `https://en.nbafantasy.nba.com/api/`

---

## Table of Contents

1. [Core Endpoints](#core-endpoints)
2. [Live Data Endpoints](#live-data-endpoints)
3. [Search and Discovery](#search-and-discovery)
4. [Data Retrieval Patterns](#data-retrieval-patterns)
5. [Advanced Queries](#advanced-queries)

---

## Core Endpoints

### 1. Bootstrap Static Data
```
GET /api/bootstrap-static/
```

**Purpose:** Master data endpoint containing all players, teams, events, and game settings.

**Cache:** 5 minutes

**Response Size:** ~2-5 MB

**What It Contains:**
- ✅ 639 NBA players with stats
- ✅ 30 NBA teams
- ✅ 160 events/gameweeks
- ✅ 2 position types (Back Court, Front Court)
- ✅ Game phases and settings

**Key Data Points:**
```javascript
{
  "elements": [/* 639 players */],
  "teams": [/* 30 teams */],
  "events": [/* 160 gameweeks */],
  "element_types": [/* 2 positions */],
  "phases": [/* game phases */],
  "game_settings": {/* rules */},
  "total_players": 7948952  // Total registered users
}
```

**Finding a Player by Last Name:**
```javascript
const bootstrap = await fetch('/api/bootstrap-static/').then(r => r.json());

// Search by last name (like the UI does)
const findPlayer = (lastName) => {
  return bootstrap.elements.find(player =>
    player.second_name.toLowerCase() === lastName.toLowerCase()
  );
};

const holmgren = findPlayer('Holmgren');
// Returns: {id: 411, first_name: "Chet", second_name: "Holmgren", ...}
```

---

### 2. Element Summary (Player Details)
```
GET /api/element-summary/{player_id}/
```

**Purpose:** Comprehensive player data including fixtures, history, and past seasons.

**Cache:** 1 minute

**Example:** `/api/element-summary/411/` (Chet Holmgren)

**Response Structure:**
```javascript
{
  "fixtures": [/* 70 upcoming fixtures */],
  "history": [/* 10 games this season */],
  "history_past": [/* 2 previous seasons */]
}
```

**What You Can Get:**
- ✅ Upcoming fixtures with dates and opponents
- ✅ Game-by-game history (current season)
- ✅ Minutes played per game
- ✅ Fantasy points per game
- ✅ Home vs Away splits
- ✅ Historical performance (previous seasons)

**Identifying Games Played vs Games Missed:**
```javascript
const summary = await fetch(`/api/element-summary/411/`).then(r => r.json());

// Games played (with minutes)
const gamesPlayed = summary.history.filter(game => game.minutes > 0);
console.log(`Games played: ${gamesPlayed.length}`);

// Games missed (DNP, injured, benched)
const gamesMissed = summary.history.filter(game => game.minutes === 0);
console.log(`Games missed: ${gamesMissed.length}`);

// Availability percentage
const availabilityPct = (gamesPlayed.length / summary.history.length) * 100;
console.log(`Availability: ${availabilityPct.toFixed(1)}%`);
```

**Example Output for Holmgren:**
- Games played: 6 (60%)
- Games missed: 4 (40%)
- Average points when playing: 38.83

---

### 3. Fixtures by Phase
```
GET /api/fixtures/?phase={phase_id}
```

**Purpose:** Game schedules, results, and per-game player statistics.

**Cache:** 5 minutes

**Query Parameters:**
- `phase` (optional): Filter by phase ID (4, 5, 6, etc.)

**Example:** `/api/fixtures/?phase=4`

**Response:** Array of fixture objects with:
```javascript
{
  "id": 95,
  "event": 14,
  "kickoff_time": "2025-11-04T00:00:00Z",
  "team_h": 3,      // Home team ID
  "team_a": 18,     // Away team ID
  "team_h_score": 109,
  "team_a_score": 125,
  "finished": true,
  "stats": [
    {
      "identifier": "points_scored",
      "h": [{"element": 45, "value": 25}],
      "a": [{"element": 357, "value": 25}]
    }
    // rebounds, assists, blocks, steals, minutes
  ]
}
```

---

## Live Data Endpoints

### 4. Event Live Stats ⭐ NEW
```
GET /api/event/{event_id}/live/
```

**Purpose:** Real-time or finalized stats for a specific gameweek showing all player performances.

**Cache:** Variable (short during live games)

**Example:** `/api/event/18/live/`

**Response Structure:**
```javascript
{
  "elements": [
    {
      "id": 411,              // Player ID (Chet Holmgren)
      "stats": {
        "minutes": 21,
        "total_points": 22,   // Fantasy points for this event
        "goals_scored": 10,   // Basketball points
        "assists": 1,
        "bonus": 0,
        "bps": 0,
        // ... other stats
      },
      "explain": [
        {
          "fixture": 119,
          "stats": [
            {
              "identifier": "minutes",
              "points": 2,
              "value": 21
            },
            {
              "identifier": "goals_scored",
              "points": 10,
              "value": 10
            }
            // Breakdown of how fantasy points were calculated
          ]
        }
      ]
    }
  ]
}
```

**Use Cases:**
- Get current gameweek performance for all players
- See who played vs who didn't
- Understand fantasy point breakdowns
- Monitor live scoring during games

**Getting Current Week Performance:**
```javascript
// Step 1: Find current event
const bootstrap = await fetch('/api/bootstrap-static/').then(r => r.json());
const currentEvent = bootstrap.events.find(e => e.is_current);

// Step 2: Get live stats for current event
const liveStats = await fetch(`/api/event/${currentEvent.id}/live/`).then(r => r.json());

// Step 3: Find specific player
const holmgrenStats = liveStats.elements.find(el => el.id === 411);
console.log(`Holmgren scored ${holmgrenStats.stats.total_points} points this week`);
```

---

### 5. Dream Team ⭐ NEW
```
GET /api/dream-team/{event_id}/
```

**Purpose:** Top performing players for a specific event (gameweek).

**Cache:** Long (after event finishes)

**Example:** `/api/dream-team/18/`

**Response Structure:**
```javascript
{
  "team": [
    {
      "element": 261,     // Player ID
      "points": 100       // Fantasy points scored
    }
    // Top ~15 players for that event
  ],
  "top_player": {
    "id": 261,
    "points": 100
  }
}
```

**Use Cases:**
- Identify top performers for a gameweek
- Benchmark player performance
- Find consistent high scorers
- Validate fantasy point calculations

---

### 6. User Profile
```
GET /api/me/
```

**Purpose:** Current user's profile, team, and watched players.

**Authentication:** Required (session cookies)

**Cache:** No cache (private data)

**Response:**
```javascript
{
  "player": {
    "id": 123456,
    "name": "My Team Name",
    "summary_overall_points": 15234,
    "summary_overall_rank": 42567,
    // ... user data
  },
  "watched": [411, 540, 261]  // Watched player IDs
}
```

---

## Search and Discovery

### Finding Players

**By Last Name (Most Common):**
```javascript
const bootstrap = await fetch('/api/bootstrap-static/').then(r => r.json());

function findPlayerByLastName(lastName) {
  return bootstrap.elements.find(p =>
    p.second_name.toLowerCase() === lastName.toLowerCase()
  );
}

// Examples
const holmgren = findPlayerByLastName('Holmgren');
const curry = findPlayerByLastName('Curry');
const james = findPlayerByLastName('James');
```

**By Full Name:**
```javascript
function findPlayerByName(searchTerm) {
  const term = searchTerm.toLowerCase();
  return bootstrap.elements.filter(p =>
    p.first_name.toLowerCase().includes(term) ||
    p.second_name.toLowerCase().includes(term) ||
    p.web_name.toLowerCase().includes(term)
  );
}

// Example
const results = findPlayerByName('alexander');
// Returns: Shai Gilgeous-Alexander and others
```

**By Team:**
```javascript
function getTeamPlayers(teamShortName) {
  const team = bootstrap.teams.find(t =>
    t.short_name.toLowerCase() === teamShortName.toLowerCase()
  );

  return bootstrap.elements.filter(p => p.team === team.id);
}

// Example
const okcPlayers = getTeamPlayers('OKC');
```

**By Position:**
```javascript
// Back Court (Guards)
const guards = bootstrap.elements.filter(p => p.element_type === 1);

// Front Court (Forwards/Centers)
const forwards = bootstrap.elements.filter(p => p.element_type === 2);
```

---

## Data Retrieval Patterns

### Pattern 1: Get Player Cost
```javascript
const bootstrap = await fetch('/api/bootstrap-static/').then(r => r.json());
const player = bootstrap.elements.find(p => p.id === 411);

// API stores price in tenths
const priceInAPI = player.now_cost;  // 135
const priceDisplay = priceInAPI / 10;  // 13.5
console.log(`$${priceDisplay}M`);  // "$13.5M"
```

### Pattern 2: Get Games Played vs Games Missed
```javascript
const summary = await fetch('/api/element-summary/411/').then(r => r.json());

// Games where player got minutes
const played = summary.history.filter(h => h.minutes > 0);

// Games where player didn't play (DNP, injured, benched)
const missed = summary.history.filter(h => h.minutes === 0);

console.log(`Played: ${played.length}, Missed: ${missed.length}`);
console.log(`Availability: ${(played.length / summary.history.length * 100).toFixed(1)}%`);

// Get details of missed games
missed.forEach(game => {
  const opponent = bootstrap.teams.find(t => t.id === game.opponent_team);
  console.log(`DNP vs ${opponent.short_name} on ${game.kickoff_time}`);
});
```

### Pattern 3: Get Current Week Fixtures
```javascript
// Step 1: Get bootstrap data
const bootstrap = await fetch('/api/bootstrap-static/').then(r => r.json());

// Step 2: Find current event
const currentEvent = bootstrap.events.find(e => e.is_current);
console.log(`Current: ${currentEvent.name} (ID: ${currentEvent.id})`);
console.log(`Deadline: ${currentEvent.deadline_time}`);

// Step 3: Get player's fixtures
const summary = await fetch('/api/element-summary/411/').then(r => r.json());

// Step 4: Find fixtures for current event
const currentWeekFixtures = summary.fixtures.filter(f =>
  f.event === currentEvent.id
);

currentWeekFixtures.forEach(fixture => {
  const opponent = bootstrap.teams.find(t =>
    t.id === (fixture.is_home ? fixture.team_a : fixture.team_h)
  );
  console.log(`${fixture.is_home ? 'vs' : '@'} ${opponent.short_name}`);
  console.log(`  Kickoff: ${fixture.kickoff_time}`);
  console.log(`  Difficulty: ${fixture.difficulty}/5`);
});
```

### Pattern 4: Get Remaining Games in Season
```javascript
const summary = await fetch('/api/element-summary/411/').then(r => r.json());

// All upcoming fixtures
const upcomingGames = summary.fixtures;
console.log(`Remaining games: ${upcomingGames.length}`);

// Next N games
const next10 = upcomingGames.slice(0, 10);
next10.forEach((fixture, i) => {
  const opponent = bootstrap.teams.find(t =>
    t.id === (fixture.is_home ? fixture.team_a : fixture.team_h)
  );
  console.log(`${i+1}. ${fixture.is_home ? 'vs' : '@'} ${opponent.short_name} - ${fixture.kickoff_time}`);
});
```

### Pattern 5: Calculate Points Per Game (when playing)
```javascript
const summary = await fetch('/api/element-summary/411/').then(r => r.json());

// Only count games where player got minutes
const gamesPlayed = summary.history.filter(h => h.minutes > 0);

const totalPoints = gamesPlayed.reduce((sum, h) => sum + h.total_points, 0);
const avgPoints = totalPoints / gamesPlayed.length;

console.log(`PPG (when playing): ${avgPoints.toFixed(2)}`);
```

### Pattern 6: Get Player Value Metrics
```javascript
const bootstrap = await fetch('/api/bootstrap-static/').then(r => r.json());
const player = bootstrap.elements.find(p => p.id === 411);

const price = player.now_cost / 10;  // Convert to millions
const points = player.total_points;

// Points per million spent
const value = points / price;
console.log(`Value: ${value.toFixed(1)} points per $1M`);

// Points per game (season average)
const ppg = parseFloat(player.points_per_game);
console.log(`Season PPG: ${ppg.toFixed(2)}`);

// Form (recent performance)
const form = parseFloat(player.form);
console.log(`Form: ${form.toFixed(1)}`);
```

---

## Advanced Queries

### Get Top Value Players
```javascript
const bootstrap = await fetch('/api/bootstrap-static/').then(r => r.json());

// Calculate value for each player
const playersWithValue = bootstrap.elements
  .filter(p => p.now_cost > 0 && p.total_points > 0)
  .map(p => ({
    ...p,
    value: p.total_points / (p.now_cost / 10)
  }))
  .sort((a, b) => b.value - a.value)
  .slice(0, 20);

playersWithValue.forEach((p, i) => {
  console.log(`${i+1}. ${p.web_name} - ${p.value.toFixed(1)} pts/$M ($${p.now_cost/10}M)`);
});
```

### Get Players with High Availability
```javascript
// Get players who played 90%+ of their games
async function getReliablePlayers(minGames = 5) {
  const bootstrap = await fetch('/api/bootstrap-static/').then(r => r.json());

  const reliablePlayers = [];

  for (const player of bootstrap.elements) {
    const summary = await fetch(`/api/element-summary/${player.id}/`).then(r => r.json());

    const totalGames = summary.history.length;
    if (totalGames < minGames) continue;

    const gamesPlayed = summary.history.filter(h => h.minutes > 0).length;
    const availability = (gamesPlayed / totalGames) * 100;

    if (availability >= 90) {
      reliablePlayers.push({
        name: player.web_name,
        availability: availability.toFixed(1),
        gamesPlayed: gamesPlayed,
        totalGames: totalGames,
        points: player.total_points
      });
    }
  }

  return reliablePlayers.sort((a, b) => b.points - a.points);
}
```

### Get Players with Favorable Upcoming Schedule
```javascript
async function getEasySchedules(numFixtures = 5) {
  const bootstrap = await fetch('/api/bootstrap-static/').then(r => r.json());

  const results = [];

  for (const player of bootstrap.elements) {
    const summary = await fetch(`/api/element-summary/${player.id}/`).then(r => r.json());

    const nextFixtures = summary.fixtures.slice(0, numFixtures);
    const avgDifficulty = nextFixtures.reduce((sum, f) => sum + f.difficulty, 0) / nextFixtures.length;

    results.push({
      name: player.web_name,
      avgDifficulty: avgDifficulty.toFixed(2),
      fixtures: nextFixtures.map(f => ({
        opponent: bootstrap.teams.find(t => t.id === (f.is_home ? f.team_a : f.team_h))?.short_name,
        difficulty: f.difficulty
      }))
    });
  }

  return results.sort((a, b) => a.avgDifficulty - b.avgDifficulty).slice(0, 20);
}
```

### Compare Players Side-by-Side
```javascript
async function comparePlayers(playerIds) {
  const bootstrap = await fetch('/api/bootstrap-static/').then(r => r.json());

  const comparisons = [];

  for (const id of playerIds) {
    const player = bootstrap.elements.find(p => p.id === id);
    const summary = await fetch(`/api/element-summary/${id}/`).then(r => r.json());

    const gamesPlayed = summary.history.filter(h => h.minutes > 0);
    const gamesMissed = summary.history.filter(h => h.minutes === 0);

    comparisons.push({
      name: player.web_name,
      price: player.now_cost / 10,
      totalPoints: player.total_points,
      ppg: parseFloat(player.points_per_game),
      gamesPlayed: gamesPlayed.length,
      gamesMissed: gamesMissed.length,
      availability: ((gamesPlayed.length / summary.history.length) * 100).toFixed(1),
      value: (player.total_points / (player.now_cost / 10)).toFixed(1),
      upcomingGames: summary.fixtures.length
    });
  }

  return comparisons;
}

// Example usage
const comparison = await comparePlayers([411, 410, 540]);
console.table(comparison);
```

---

## Important Data Format Notes

### Prices (in tenths)
```javascript
// API returns prices in tenths
const apiPrice = 135;
const displayPrice = apiPrice / 10;  // 13.5
console.log(`$${displayPrice}M`);
```

### String vs Number Fields
```javascript
// Some numeric values are strings - convert when calculating
const form = parseFloat(player.form);
const ppg = parseFloat(player.points_per_game);
const ownership = parseFloat(player.selected_by_percent);
```

### Dates and Times
```javascript
// All times are in UTC (ISO 8601 format)
const kickoff = "2025-11-09T23:00:00Z";
const date = new Date(kickoff);

// Convert to local timezone
console.log(date.toLocaleString());
```

### Player Status Codes
```javascript
const statusCodes = {
  'a': 'Available',
  'd': 'Doubtful',
  'i': 'Injured',
  'u': 'Unavailable',
  's': 'Suspended',
  'n': 'Not in squad'
};

console.log(statusCodes[player.status]);
```

---

## Complete Example: Player Analysis

```javascript
async function analyzePlayer(lastName) {
  // 1. Find player
  const bootstrap = await fetch('/api/bootstrap-static/').then(r => r.json());
  const player = bootstrap.elements.find(p =>
    p.second_name.toLowerCase() === lastName.toLowerCase()
  );

  if (!player) {
    console.log('Player not found');
    return;
  }

  // 2. Get detailed data
  const summary = await fetch(`/api/element-summary/${player.id}/`).then(r => r.json());

  // 3. Calculate stats
  const gamesPlayed = summary.history.filter(h => h.minutes > 0);
  const gamesMissed = summary.history.filter(h => h.minutes === 0);

  const totalPoints = gamesPlayed.reduce((sum, h) => sum + h.total_points, 0);
  const avgPoints = totalPoints / gamesPlayed.length;

  const team = bootstrap.teams.find(t => t.id === player.team);
  const position = player.element_type === 1 ? 'Back Court' : 'Front Court';

  // 4. Get current week
  const currentEvent = bootstrap.events.find(e => e.is_current);
  const liveStats = await fetch(`/api/event/${currentEvent.id}/live/`).then(r => r.json());
  const thisWeek = liveStats.elements.find(el => el.id === player.id);

  // 5. Output analysis
  console.log('='.repeat(60));
  console.log(`PLAYER ANALYSIS: ${player.first_name} ${player.second_name}`);
  console.log('='.repeat(60));
  console.log(`\nBASIC INFO:`);
  console.log(`  ID: ${player.id}`);
  console.log(`  Team: ${team.name} (${team.short_name})`);
  console.log(`  Position: ${position}`);
  console.log(`  Status: ${player.status === 'a' ? 'Available' : player.status}`);

  console.log(`\nPRICING:`);
  console.log(`  Current Price: $${player.now_cost / 10}M`);
  console.log(`  Value: ${(player.total_points / (player.now_cost / 10)).toFixed(1)} pts/$M`);

  console.log(`\nPERFORMANCE:`);
  console.log(`  Total Points: ${player.total_points}`);
  console.log(`  Season PPG: ${parseFloat(player.points_per_game).toFixed(2)}`);
  console.log(`  PPG (when playing): ${avgPoints.toFixed(2)}`);
  console.log(`  Form: ${parseFloat(player.form).toFixed(1)}`);

  console.log(`\nAVAILABILITY:`);
  console.log(`  Games Played: ${gamesPlayed.length}`);
  console.log(`  Games Missed: ${gamesMissed.length}`);
  console.log(`  Availability: ${(gamesPlayed.length / summary.history.length * 100).toFixed(1)}%`);

  console.log(`\nCURRENT WEEK (${currentEvent.name}):`);
  if (thisWeek) {
    console.log(`  Points: ${thisWeek.stats.total_points}`);
    console.log(`  Minutes: ${thisWeek.stats.minutes}`);
  }

  console.log(`\nUPCOMING:`);
  console.log(`  Remaining Games: ${summary.fixtures.length}`);
  console.log(`  Next 5 fixtures:`);
  summary.fixtures.slice(0, 5).forEach(f => {
    const opp = bootstrap.teams.find(t => t.id === (f.is_home ? f.team_a : f.team_h));
    console.log(`    ${f.is_home ? 'vs' : '@'} ${opp.short_name} (Difficulty: ${f.difficulty}/5)`);
  });

  console.log(`\nOWNERSHIP:`);
  console.log(`  Selected by: ${player.selected_by_percent}% of teams`);
  console.log(`  Transfers (season): ${player.transfers_in} in, ${player.transfers_out} out`);

  console.log('='.repeat(60));
}

// Run analysis
await analyzePlayer('Holmgren');
```

---

## API Reliability Notes

- ✅ All endpoints are stable and reliable
- ✅ No authentication required for player data
- ✅ Aggressive caching (respect cache headers)
- ✅ No explicit rate limiting detected
- ⚠️ Large payloads on bootstrap endpoint (~2-5MB)
- ⚠️ Player IDs are consistent across endpoints
- ⚠️ Times are always in UTC

---

*Last Updated: 2025-11-08*
*Validated with real data from Chet Holmgren (ID: 411)*
