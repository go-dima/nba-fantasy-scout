# NBA Fantasy API Documentation

## Base URL
`https://en.nbafantasy.nba.com`

---

## Discovered API Endpoints

### 1. Bootstrap Static Data
**Endpoint:** `/api/bootstrap-static/`  
**Method:** GET  
**Authentication:** Not required  
**Description:** Main endpoint that provides all static game data including players, teams, events, and game settings.

**Response Structure:**
```json
{
  "chips": [],           // Available game chips/powerups
  "events": [],          // All gameweeks (160 total)
  "game_settings": {},   // Game configuration
  "game_config": {},     // Additional configuration
  "phases": [],          // Season phases (Overall, Gameweek 1-25)
  "teams": [],           // All 30 NBA teams
  "total_players": 48073,
  "element_stats": [],   // Available statistics types
  "element_types": [],   // Player positions (Back Court, Front Court)
  "elements": []         // All 639 players with detailed stats
}
```

**Key Data Points:**
- **639 players** total
- **30 teams**
- **160 events** (gamedays)
- **26 phases** (Overall + 25 gameweeks)

---

### 2. Player Detail / Element Summary
**Endpoint:** `/api/element-summary/{player_id}/`  
**Method:** GET  
**Authentication:** Not required  
**Description:** Detailed information for a specific player including fixtures, history, and past seasons.

**Example:** `/api/element-summary/411/` (Chet Holmgren)

**Response Structure:**
```json
{
  "fixtures": [],      // Upcoming 70 fixtures for the player
  "history": [],       // Current season game-by-game history (10 games played)
  "history_past": []   // Previous seasons summary (2023/24, 2024/25)
}
```

**Fixtures Data:**
- `id`: Fixture ID
- `event`: Event/gameweek number
- `event_name`: "Gameweek X - Day Y"
- `kickoff_time`: ISO timestamp
- `is_home`: Boolean
- `team_h`, `team_a`: Home/away team IDs
- `finished`: Boolean

**History Data (Per Game):**
- `fixture`: Fixture ID
- `round`: Event number
- `minutes`: Minutes played
- `points_scored`: NBA points
- `rebounds`, `assists`, `blocks`, `steals`: Stats
- `total_points`: Fantasy points (in tenths, divide by 10)
- `value`: Player price at time
- `transfers_in`, `transfers_out`: Transfer activity
- `selected`: Number of teams that selected the player
- `team_h_score`, `team_a_score`: Game scores

---

### 3. Live Event Data
**Endpoint:** `/api/event/{event_id}/live/`  
**Method:** GET  
**Authentication:** Not required  
**Description:** Real-time/final stats for all players in a specific gameweek.

**Example:** `/api/event/18/live/`

**Response Structure:**
```json
{
  "elements": [
    {
      "id": 411,
      "stats": {
        "minutes": 21,
        "points_scored": 10,
        "rebounds": 7,
        "assists": 1,
        "blocks": 1,
        "steals": 0,
        "total_points": 220,  // Fantasy points in tenths
        "in_dreamteam": false
      },
      "explain": [
        {
          "fixture": 132,
          "stats": [
            {
              "identifier": "minutes",
              "points": 0,
              "value": 21,
              "points_modification": 0
            }
            // ... more stats
          ]
        }
      ],
      "modified": false
    }
  ]
}
```

---

### 4. Fixtures by Phase
**Endpoint:** `/api/fixtures/?phase={phase_id}`  
**Method:** GET  
**Authentication:** Not required  
**Description:** Get all fixtures for a specific phase/gameweek.

**Query Parameters:**
- `phase`: Phase ID (1=Overall, 2-26=Gameweeks 1-25, or 4-5 for current phases)

**Response Structure:**
```json
[
  {
    "code": 22500156,
    "event": 14,
    "finished": true,
    "id": 95,
    "kickoff_time": "2025-11-04T00:00:00Z",
    "team_a": 18,
    "team_a_score": 125,
    "team_h": 3,
    "team_h_score": 109,
    "arena_name": "Barclays Center",
    "arena_city": "Brooklyn",
    "stats": [
      {
        "identifier": "points_scored",
        "a": [{"value": 25, "element": 357}],  // Away team stats
        "h": [{"value": 25, "element": 45}]    // Home team stats
      }
    ]
  }
]
```

---

### 5. Dream Team
**Endpoint:** `/api/dream-team/{event_id}/`  
**Method:** GET  
**Authentication:** Not required  
**Description:** Best performing team/players for a specific event.

**Response Structure:**
```json
{
  "top_player": {
    "id": 327,
    "points": 860  // Fantasy points in tenths
  },
  "team": [
    {
      "element": 287,
      "points": 610,
      "position": 1
    }
  ]
}
```

---

### 6. User Data
**Endpoint:** `/api/me/`  
**Method:** GET  
**Authentication:** Required (Cookie-based)  
**Description:** Returns current user information if authenticated, null otherwise.

---

### 7. Transfers (Login Required)
**Endpoint:** `/transfers`  
**Method:** GET  
**Authentication:** Required  
**Description:** Page showing transfer activity. Not accessible without login.

---

## Player Data Model

### Element (Player) Structure from Bootstrap-Static

```json
{
  "id": 411,
  "first_name": "Chet",
  "second_name": "Holmgren",
  "web_name": "C.Holmgren",
  "code": 1631096,
  "element_type": 2,          // Position ID (2 = Front Court)
  "team": 21,                 // Team ID (Oklahoma City Thunder)
  "team_code": 1610612760,    // NBA team code
  
  // Pricing
  "now_cost": 135,            // Price in tenths ($13.5M)
  "cost_change_event": 0,
  "cost_change_start": 0,
  
  // Performance
  "total_points": 2330,       // Total fantasy points in tenths (233.0)
  "event_points": 220,        // Points in current event (22.0)
  "form": "233.0",
  "points_per_game": "388.3", // Per game average
  
  // Selection & Transfers
  "selected_by_percent": "2.6",
  "transfers_in": 468,
  "transfers_out": 1435,
  "transfers_in_event": 1,
  "transfers_out_event": 4,
  
  // Value Metrics
  "value_form": "17.3",       // Points per cost (recent form)
  "value_season": "172.6",    // Points per cost (season)
  
  // Availability
  "status": "a",              // 'a' = available, 'd' = doubtful, 'i' = injured, etc.
  "chance_of_playing_this_round": 100,
  "chance_of_playing_next_round": 100,
  "news": "",                 // Injury/news text
  "can_transact": true,
  "can_select": true,
  
  // Stats
  "minutes": 186,             // Total minutes played
  "points_scored": 113,       // NBA points scored
  "rebounds": 53,
  "assists": 11,
  "blocks": 9,
  "steals": 6,
  
  // Metadata
  "photo": "1631096.jpg",
  "opta_code": "p1631096",
  "dreamteam_count": 1,
  "in_dreamteam": false
}
```

---

## Fantasy Points Scoring System

Based on the live event data and explanations:

- **Minutes Played:** Appears to give 0 base points
- **Points Scored:** +10 fantasy points per NBA point
- **Rebounds:** +10 fantasy points per rebound
- **Assists:** +20 fantasy points per assist
- **Blocks:** +30 fantasy points per block
- **Steals:** +10 fantasy points per steal (estimated)
- **Turnovers:** Likely negative points

**Note:** All fantasy points in API responses are in tenths (divide by 10 for actual points).

---

## Team Data Structure

```json
{
  "id": 21,
  "name": "Oklahoma City Thunder",
  "short_name": "OKC",
  "code": 1610612760,
  "city": "Oklahoma City",
  "division": "Northwest",
  "conference": "West",
  "state": "OK"
}
```

---

## Event (Gameweek) Structure

```json
{
  "id": 18,
  "name": "Gameweek 3 - Day 5",
  "deadline_time": "2025-11-07T23:30:00Z",
  "deadline_time_epoch": 1762558200,
  "finished": true,
  "is_current": true,
  "is_next": false,
  "average_entry_score": 1831,
  "highest_score": 3870,
  "highest_scoring_entry": 22165,
  "most_selected": 540,          // Most selected player ID
  "most_transferred_in": 90,     // Most transferred in player ID
  "most_captained": 540,         // Most captained player ID
  "top_element": 327,            // Highest scoring player ID
  "top_element_info": {
    "id": 327,
    "points": 860
  },
  "transfers_made": 2752,
  "chip_plays": [
    {"chip_name": "wildcard", "num_played": 124}
  ]
}
```

---

## Position Types (Element Types)

```json
{
  "id": 1,
  "singular_name": "Back Court",
  "singular_name_short": "BC",
  "plural_name": "Back Court",
  "plural_name_short": "BC",
  "squad_select": 5,
  "squad_min_play": 2,
  "squad_max_play": 3,
  "element_count": 294
}
```

**Positions:**
- **Back Court (BC):** Guards - 294 players
- **Front Court (FC):** Forwards/Centers - 345 players

**Team Requirements:**
- Select 5 Back Court + 5 Front Court = 10 total
- Must play 2-3 Back Court
- Must play 2-3 Front Court
- Starting 5 total

---

## Usage Examples

### Get All Players
```javascript
const response = await fetch('https://en.nbafantasy.nba.com/api/bootstrap-static/');
const data = await response.json();
const players = data.elements;
```

### Find Player by Name
```javascript
const holmgren = players.find(p => p.web_name.includes('Holmgren'));
```

### Get Player Details
```javascript
const playerId = 411;
const response = await fetch(`https://en.nbafantasy.nba.com/api/element-summary/${playerId}/`);
const playerDetail = await response.json();
```

### Get Live Event Data
```javascript
const eventId = 18;
const response = await fetch(`https://en.nbafantasy.nba.com/api/event/${eventId}/live/`);
const liveData = await response.json();
const playerLive = liveData.elements.find(e => e.id === 411);
```

### Get Current Week Fixtures
```javascript
const response = await fetch('https://en.nbafantasy.nba.com/api/fixtures/?phase=4');
const fixtures = await response.json();
```

---

## Important Notes

1. **Fantasy Points Format:** All fantasy points are returned in tenths. Always divide by 10.
   - API: `2330` → Actual: `233.0` points
   
2. **Price Format:** Player prices are in tenths of millions.
   - API: `135` → Actual: `$13.5M`

3. **Authentication:** Most endpoints are public. Only user-specific data (my-team, transfers, leagues) requires authentication.

4. **CORS:** API appears to allow cross-origin requests.

5. **Rate Limiting:** Not observed during testing, but implement reasonable delays in production.

6. **Data Updates:** Live event data updates in real-time during games. Bootstrap-static is cached (5 minutes based on headers).

7. **Historical Data:** Two previous seasons available in `history_past` for each player.

8. **Season Structure:** 
   - 160 total events (gamedays)
   - 25 gameweeks
   - Each gameweek has multiple days (varies: 4-7 days)

---

## Cache Headers

Bootstrap-static response includes:
```
cache-control: max-age=300, stale-while-revalidate=3600, stale-if-error=3600
```
- Fresh for 5 minutes
- Can serve stale for 1 hour while revalidating
- Can serve stale on error for 1 hour

---

## Endpoint Summary Table

| Endpoint | Auth Required | Data Provided | Update Frequency |
|----------|---------------|---------------|------------------|
| `/api/bootstrap-static/` | No | All players, teams, events | ~5 minutes |
| `/api/element-summary/{id}/` | No | Player fixtures, history | ~5 minutes |
| `/api/event/{id}/live/` | No | Live gameweek stats | Real-time |
| `/api/fixtures/?phase={id}` | No | Fixtures for phase | Static/Daily |
| `/api/dream-team/{id}/` | No | Best team for event | Post-event |
| `/api/me/` | Yes | Current user info | Real-time |
| `/transfers` | Yes | Transfer activity page | Real-time |

