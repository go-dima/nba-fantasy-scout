# NBA Fantasy API - Quick Reference

## Base URL
```
https://en.nbafantasy.nba.com/api/
```

## Endpoints Overview

| Endpoint | Method | Cache | Auth | Purpose |
|----------|--------|-------|------|---------|
| `/bootstrap-static/` | GET | 5 min | No | Get all players, teams, events, and game data |
| `/fixtures/` | GET | 5 min | No | Get game schedules, results, and player stats |
| `/element-summary/{id}/` | GET | 1 min | No | Get individual player details and history |
| `/me/` | GET | No cache | Yes | Get current user profile and watched players |

## Media Assets

| Resource | URL Pattern | Format |
|----------|-------------|--------|
| Player Photos | `https://cdn.nba.com/headshots/nba/latest/520x380/{code}.png` | PNG |
| Team Logos | `https://cdn.nba.com/logos/nba/{team_id}/global/L/logo.svg` | SVG |

---

## 1. Bootstrap Static Data

**The most important endpoint** - provides all core game data.

```
GET /api/bootstrap-static/
```

### Returns
- ✅ All 530+ NBA players with stats
- ✅ All 30 NBA teams
- ✅ All events/gameweeks
- ✅ Player positions (Back Court, Front Court)
- ✅ Game settings and rules
- ✅ Available chips/power-ups
- ✅ Game phases

### Key Data Points
- Player prices and ownership
- Total fantasy points
- Form and recent performance
- Team strength ratings
- Event deadlines and status
- Squad requirements and budget

### When to Use
- Application initialization
- Refreshing player lists
- Building team selection UI
- Calculating budgets and values

### Cache
```
max-age=300 (5 minutes)
stale-while-revalidate=3600 (1 hour)
```

### Response Size
~2-5 MB (large payload)

---

## 2. Fixtures and Games

Get NBA game schedules, results, and per-game statistics.

```
GET /api/fixtures/?phase={phase_id}
```

### Parameters
- `phase` (optional): Filter by phase ID (e.g., 4, 5)

### Returns
- ✅ Game schedules and kickoff times
- ✅ Final scores (for finished games)
- ✅ Venue information (arena, city, state)
- ✅ Per-game player statistics:
  - Points scored
  - Assists
  - Rebounds
  - Blocks
  - Steals
  - Minutes played

### When to Use
- Displaying game results
- Calculating fantasy points from real stats
- Analyzing player performance by game
- Building fixture lists
- Identifying top performers

### Cache
```
max-age=300 (5 minutes)
```

---

## 3. Player Details

Get comprehensive information for a specific player.

```
GET /api/element-summary/{player_id}/
```

### Parameters
- `player_id` (required): Element ID from bootstrap data

### Returns
- ✅ Upcoming fixtures with difficulty ratings
- ✅ Game-by-game performance history (current season)
- ✅ Previous season statistics
- ✅ Detailed per-game stats:
  - Fantasy points earned
  - Minutes played
  - All basketball statistics
  - Home/away performance
  - Opponent difficulty

### When to Use
- Player profile pages
- Detailed player analysis
- Form analysis and trends
- Fixture difficulty assessment
- Historical performance comparison

### Cache
```
max-age=60 (1 minute)
```

---

## 4. User Profile

Get current user's profile and watched players.

```
GET /api/me/
```

### Authentication
**Required** - needs session cookies from NBA ID login

### Returns
- ✅ User's fantasy team information
- ✅ Overall rank and points
- ✅ Current event performance
- ✅ Team budget and value
- ✅ List of watched/favorited players
- ✅ League participation

### When to Use
- User profile display
- Personalization features
- Watchlist functionality
- Rank and points display

### Cache
```
no-cache (private data)
```

---

## Quick Usage Patterns

### Initial Application Load
```
1. GET /api/bootstrap-static/
   → Cache for 5 minutes
   → Store all players, teams, events locally

2. GET /api/fixtures/?phase={current_phase}
   → Cache for 5 minutes
   → Get live scores and stats
```

### Player Detail Page
```
1. Retrieve player from cached bootstrap data
   → Basic info, price, total points

2. GET /api/element-summary/{player_id}/
   → Fresh data every minute
   → Detailed history and fixtures
```

### Live Score Updates
```
Poll every 30-60 seconds during games:
GET /api/fixtures/?phase={current_phase}
```

### User Dashboard
```
1. GET /api/me/
   → User profile and rank

2. Use cached bootstrap data
   → Display team composition
```

---

## Data Relationships

```
Bootstrap Static
├── elements[] (players)
│   ├── .id → used in /element-summary/{id}/
│   ├── .team → teams[].id
│   ├── .element_type → element_types[].id
│   └── .code → used for player photos
│
├── teams[]
│   ├── .id → used in fixtures
│   └── .pulse_id → used for team logos
│
└── events[]
    └── .id → used in fixtures

Fixtures
├── .team_h → teams[].id
├── .team_a → teams[].id
├── .event → events[].id
└── .stats[].element → elements[].id

Element Summary
├── .fixtures[].team_h → teams[].id
├── .fixtures[].team_a → teams[].id
└── .history[].opponent_team → teams[].id
```

---

## HTTP Headers (Recommended)

```http
User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36
Referer: https://en.nbafantasy.nba.com/
Accept: application/json
```

For authenticated requests:
```http
Cookie: [session cookies from NBA ID login]
```

---

## Response Format

All endpoints return JSON with appropriate headers:

```http
Content-Type: application/json
Cache-Control: max-age=300, stale-while-revalidate=3600
Server: openresty
Strict-Transport-Security: max-age=31557600
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
```

---

## Rate Limiting

- No explicit rate limiting detected
- Respect cache headers to minimize requests
- Implement exponential backoff for retries
- Avoid concurrent requests to the same endpoint

---

## Error Handling

### HTTP Status Codes
- `200` - Success
- `304` - Not Modified (use cached data)
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Server Error
- `503` - Service Unavailable

### Error Response Format
```json
{
  "detail": "Error message"
}
```

---

## Best Practices

### ✅ DO
- Cache bootstrap data for 5 minutes
- Use conditional requests (If-None-Match, If-Modified-Since)
- Implement stale-while-revalidate pattern
- Fetch player summaries only when needed
- Respect cache-control headers
- Handle 304 Not Modified responses

### ❌ DON'T
- Don't call bootstrap on every page load
- Don't fetch all player summaries at once
- Don't ignore cache headers
- Don't make requests faster than cache duration
- Don't hammer the API during peak times

---

## Common Use Cases

### 1. Build a Player List
```
GET /api/bootstrap-static/
→ Use elements[] array
→ Filter by element_type (1=BC, 2=FC)
→ Sort by total_points, form, or price
```

### 2. Show Game Results
```
GET /api/fixtures/?phase={current_phase}
→ Filter by finished=true
→ Display scores and stats
```

### 3. Analyze Player Form
```
GET /api/element-summary/{player_id}/
→ Use history[] array
→ Calculate average points from last N games
→ Check upcoming fixtures[] difficulty
```

### 4. Calculate Fantasy Points
```
From fixtures stats[]:
- Points scored: value
- Assists: value
- Rebounds: value
- Steals/Blocks: value
Apply fantasy scoring formula
```

### 5. Build Team Selector
```
GET /api/bootstrap-static/
→ Filter available players
→ Check now_cost against budget
→ Enforce squad_squadsize (8 players)
→ Enforce squad_team_limit (4 per team)
→ Total cost ≤ squad_total_spend (6000)
```

---

## Data Categories

### Player Data
- Basic info (name, team, position)
- Pricing and ownership
- Season statistics
- Form and trends
- Availability status

### Game Data
- Schedules and kickoff times
- Live/final scores
- Per-game player statistics
- Venue information

### Team Data
- Team names and codes
- Strength ratings
- Attack/defense metrics
- Fixture difficulty

### Event Data
- Gameweek schedules
- Deadlines
- Average scores
- Top performers

### User Data
- Profile information
- Rank and points
- Watched players
- League participation

---

## Quick Code Examples

### JavaScript/Node.js
```javascript
const BASE_URL = 'https://en.nbafantasy.nba.com/api';

// Get all data
const bootstrap = await fetch(`${BASE_URL}/bootstrap-static/`)
  .then(r => r.json());

// Get player details
const player = await fetch(`${BASE_URL}/element-summary/410/`)
  .then(r => r.json());

// Get fixtures
const fixtures = await fetch(`${BASE_URL}/fixtures/?phase=4`)
  .then(r => r.json());
```

### Python
```python
import requests

BASE_URL = "https://en.nbafantasy.nba.com/api"

# Get all data
bootstrap = requests.get(f"{BASE_URL}/bootstrap-static/").json()

# Get player details
player = requests.get(f"{BASE_URL}/element-summary/410/").json()

# Get fixtures
fixtures = requests.get(f"{BASE_URL}/fixtures/", params={"phase": 4}).json()
```

### cURL
```bash
# Get bootstrap data
curl "https://en.nbafantasy.nba.com/api/bootstrap-static/"

# Get player details
curl "https://en.nbafantasy.nba.com/api/element-summary/410/"

# Get fixtures
curl "https://en.nbafantasy.nba.com/api/fixtures/?phase=4"
```

---

## Media Assets Examples

### Player Photos
```
Small:    https://cdn.nba.com/headshots/nba/latest/260x190/{code}.png
Standard: https://cdn.nba.com/headshots/nba/latest/520x380/{code}.png
Large:    https://cdn.nba.com/headshots/nba/latest/1040x760/{code}.png
```

Example (Shai Gilgeous-Alexander, code 1628983):
```
https://cdn.nba.com/headshots/nba/latest/520x380/1628983.png
```

### Team Logos
```
Small: https://cdn.nba.com/logos/nba/{team_id}/global/S/logo.svg
Large: https://cdn.nba.com/logos/nba/{team_id}/global/L/logo.svg
```

Example (LA Clippers, team_id 1610612746):
```
https://cdn.nba.com/logos/nba/1610612746/global/L/logo.svg
```

---

## Glossary

- **Element**: A player in the fantasy game
- **Event**: A gameweek or game day
- **Fixture**: An NBA game/match
- **Bootstrap**: Initial data load with all reference information
- **Phase**: A multi-event period in the fantasy season
- **BC**: Back Court (Guards)
- **FC**: Front Court (Forwards/Centers)
- **GW**: Gameweek

---

*Quick reference guide for NBA Fantasy API*
*Base URL: `https://en.nbafantasy.nba.com/api/`*
*Last updated: 2025-11-08*
