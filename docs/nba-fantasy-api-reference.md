# NBA Fantasy API Reference

## Overview

The NBA Fantasy platform provides a REST API for accessing player data, game statistics, fixtures, and fantasy-related information. The API follows similar patterns to Fantasy Premier League (FPL) and uses JSON for all responses.

**Base URL**: `https://en.nbafantasy.nba.com/api/`

**API Version**: Not explicitly versioned, but follows a stable schema.

## Authentication

### Public Endpoints
Most data endpoints are publicly accessible without authentication and do not require API keys.

### Authenticated Endpoints
User-specific endpoints (e.g., `/api/me/`) require authentication via cookies obtained through the NBA ID login system.

**Authentication Method**: Cookie-based session authentication
- Login through the web interface at `https://en.nbafantasy.nba.com/`
- Session cookies are automatically set after login
- No API tokens or keys required

## Rate Limiting

**No explicit rate limiting** has been detected on public endpoints. However, best practices suggest:
- Respect cache headers (max-age, stale-while-revalidate)
- Avoid excessive concurrent requests
- Implement exponential backoff for retries

## Caching Strategy

The API implements aggressive caching to reduce server load:

| Endpoint Type | Cache Duration | Stale-While-Revalidate |
|--------------|----------------|------------------------|
| Static Data (bootstrap) | 300 seconds (5 min) | 3600 seconds (1 hour) |
| Fixtures | 300 seconds (5 min) | 3600 seconds (1 hour) |
| Player Details | 60 seconds (1 min) | Not specified |
| User Data | No cache (private) | N/A |

**CDN**: Content delivered via Varnish cache and OpenResty

---

## API Endpoints

### 1. Bootstrap Static Data

**The most important endpoint** - provides all core game data in a single response.

```
GET /api/bootstrap-static/
```

#### Description
Returns comprehensive fantasy game data including all players, teams, events (gameweeks), element types (positions), chips, and game settings. This should be the first endpoint called when initializing your application.

#### Request Parameters
None

#### Request Headers
```http
sec-ch-ua-platform: "macOS"
referer: https://en.nbafantasy.nba.com/
user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36
sec-ch-ua-mobile: ?0
```

#### Response Structure
```json
{
  "chips": [
    {
      "chip_type": "bboost",
      "name": "Bench Boost",
      "number": 1,
      "start_event": null,
      "stop_event": null,
      "is_pending": false
    }
  ],
  "events": [
    {
      "id": 1,
      "name": "Gameweek 1 - Day 1",
      "deadline_time": "2025-10-21T23:00:00Z",
      "average_entry_score": 973,
      "finished": true,
      "data_checked": true,
      "highest_scoring_entry": 12345,
      "deadline_time_epoch": 1729548000,
      "deadline_time_game_offset": 0,
      "highest_score": 1234,
      "is_previous": false,
      "is_current": false,
      "is_next": false,
      "cup_leagues_created": false,
      "h2h_ko_matches_created": false,
      "most_selected": 540,
      "most_transferred_in": 1,
      "top_element": 261,
      "top_element_info": {
        "id": 261,
        "points": 820
      },
      "transfers_made": 0,
      "most_captained": 540,
      "most_vice_captained": 410
    }
  ],
  "elements": [
    {
      "id": 410,
      "photo": "1628983.png",
      "web_name": "Alexander",
      "team_code": 18,
      "status": "a",
      "code": 1628983,
      "first_name": "Shai",
      "second_name": "Gilgeous-Alexander",
      "squad_number": null,
      "news": "",
      "now_cost": 600,
      "chance_of_playing_this_round": null,
      "chance_of_playing_next_round": null,
      "value_form": "0.0",
      "value_season": "51.8",
      "cost_change_start": 0,
      "cost_change_event": 0,
      "cost_change_start_fall": 0,
      "cost_change_event_fall": 0,
      "in_dreamteam": false,
      "dreamteam_count": 2,
      "selected_by_percent": "66.3",
      "form": "0.0",
      "transfers_out": 0,
      "transfers_in": 0,
      "transfers_out_event": 0,
      "transfers_in_event": 0,
      "loans_in": 0,
      "loans_out": 0,
      "loaned_in": 0,
      "loaned_out": 0,
      "total_points": 3107,
      "event_points": 0,
      "points_per_game": "186.1",
      "ep_this": null,
      "ep_next": null,
      "special": false,
      "minutes": 598,
      "goals_scored": 0,
      "assists": 95,
      "clean_sheets": 0,
      "goals_conceded": 0,
      "own_goals": 0,
      "penalties_saved": 0,
      "penalties_missed": 0,
      "yellow_cards": 0,
      "red_cards": 0,
      "saves": 0,
      "bonus": 0,
      "bps": 0,
      "influence": "0.0",
      "creativity": "0.0",
      "threat": "0.0",
      "ict_index": "0.0",
      "starts": 17,
      "expected_goals": "0.00",
      "expected_assists": "0.00",
      "expected_goal_involvements": "0.00",
      "expected_goals_conceded": "0.00",
      "influence_rank": 0,
      "influence_rank_type": 0,
      "creativity_rank": 0,
      "creativity_rank_type": 0,
      "threat_rank": 0,
      "threat_rank_type": 0,
      "ict_index_rank": 0,
      "ict_index_rank_type": 0,
      "corners_and_indirect_freekicks_order": null,
      "corners_and_indirect_freekicks_text": "",
      "direct_freekicks_order": null,
      "direct_freekicks_text": "",
      "penalties_order": null,
      "penalties_text": "",
      "expected_goals_per_90": 0.00,
      "saves_per_90": 0.00,
      "expected_assists_per_90": 0.00,
      "expected_goal_involvements_per_90": 0.00,
      "expected_goals_conceded_per_90": 0.00,
      "goals_conceded_per_90": 0.00,
      "now_cost_rank": 1,
      "now_cost_rank_type": 1,
      "form_rank": 0,
      "form_rank_type": 0,
      "points_per_game_rank": 1,
      "points_per_game_rank_type": 1,
      "selected_rank": 1,
      "selected_rank_type": 1,
      "starts_per_90": 0.00,
      "clean_sheets_per_90": 0.00,
      "element_type": 1,
      "team": 18
    }
  ],
  "teams": [
    {
      "code": 1,
      "draw": 0,
      "form": null,
      "id": 1,
      "loss": 5,
      "name": "Atlanta",
      "played": 10,
      "points": 5,
      "position": 13,
      "short_name": "ATL",
      "strength": 3,
      "team_division": null,
      "unavailable": false,
      "win": 5,
      "strength_overall_home": 1050,
      "strength_overall_away": 1020,
      "strength_attack_home": 1050,
      "strength_attack_away": 1020,
      "strength_defence_home": 1050,
      "strength_defence_away": 1020,
      "pulse_id": 1
    }
  ],
  "element_types": [
    {
      "id": 1,
      "plural_name": "Back Court",
      "plural_name_short": "BC",
      "singular_name": "Back Court",
      "singular_name_short": "BC",
      "squad_select": 3,
      "squad_min_select": null,
      "squad_max_select": null,
      "squad_min_play": 1,
      "squad_max_play": 3,
      "ui_shirt_specific": false,
      "sub_positions_locked": [],
      "element_count": 222
    },
    {
      "id": 2,
      "plural_name": "Front Court",
      "plural_name_short": "FC",
      "singular_name": "Front Court",
      "singular_name_short": "FC",
      "squad_select": 5,
      "squad_min_select": null,
      "squad_max_select": null,
      "squad_min_play": 2,
      "squad_max_play": 5,
      "ui_shirt_specific": false,
      "sub_positions_locked": [],
      "element_count": 308
    }
  ],
  "game_settings": {
    "league_join_private_max": 20,
    "league_join_public_max": 20,
    "league_max_size_public_classic": 1000000,
    "league_max_size_public_h2h": 1000000,
    "league_max_size_private_h2h": 16,
    "league_max_ko_rounds_private_h2h": 4,
    "league_prefix_public": "NBA",
    "league_points_h2h_win": 3,
    "league_points_h2h_lose": 0,
    "league_points_h2h_draw": 1,
    "league_ko_first_instead_of_random": false,
    "cup_start_event_id": null,
    "cup_stop_event_id": null,
    "cup_qualifying_method": null,
    "cup_type": null,
    "featured_entries": [],
    "percentile_ranks": [],
    "squad_squadplay": 8,
    "squad_squadsize": 8,
    "squad_team_limit": 4,
    "squad_total_spend": 6000,
    "ui_currency_multiplier": 10,
    "ui_use_special_shirts": false,
    "ui_special_shirt_exclusions": [],
    "stats_form_days": 30,
    "sys_vice_captain_enabled": true,
    "transfers_cap": null,
    "transfers_sell_on_fee": 0.0,
    "league_h2h_tiebreak": [],
    "timezone": "UTC"
  },
  "phases": [
    {
      "id": 4,
      "name": "Phase 4",
      "start_event": 14,
      "stop_event": 18
    }
  ],
  "total_players": 7948952
}
```

#### Response Fields

**Chips**: Fantasy game power-ups (Bench Boost, Triple Captain, etc.)
- `chip_type`: Unique identifier for the chip
- `name`: Display name
- `number`: How many times it can be used
- `start_event`/`stop_event`: Availability window
- `is_pending`: Whether it's queued for use

**Events**: Gameweeks/game days
- `id`: Unique event identifier
- `name`: Display name (e.g., "Gameweek 1 - Day 1")
- `deadline_time`: ISO 8601 timestamp for deadline
- `average_entry_score`: Average fantasy points scored
- `finished`: Whether the event is complete
- `most_selected`: Player ID most selected by users
- `top_element`: Highest scoring player ID
- `most_captained`: Player ID most captained

**Elements**: All NBA players in the fantasy game
- `id`: Unique player identifier (used across all APIs)
- `code`: NBA player code
- `photo`: Filename for player headshot (use with CDN URL)
- `web_name`: Display name
- `first_name`/`second_name`: Full name
- `team`: Team ID reference
- `element_type`: Position type (1=Back Court, 2=Front Court)
- `now_cost`: Current fantasy price (multiply by 0.1 for display)
- `total_points`: Total fantasy points this season
- `event_points`: Points in current/last event
- `points_per_game`: Average points per game (string)
- `minutes`: Total minutes played
- `assists`: Total assists
- `starts`: Number of games started
- `selected_by_percent`: Percentage of users who own this player
- `transfers_in`/`transfers_out`: Transfer activity
- `form`: Recent form rating
- `status`: Player status (a=available, d=doubtful, i=injured, u=unavailable)
- `news`: Injury or availability news

**Teams**: NBA teams
- `id`: Unique team identifier
- `code`: Team code
- `name`: Full team name
- `short_name`: Abbreviation (e.g., "ATL", "BOS")
- `played`: Games played
- `win`/`loss`/`draw`: Record
- `strength`: Overall team strength rating
- `strength_attack_home`/`strength_attack_away`: Attack ratings
- `strength_defence_home`/`strength_defence_away`: Defense ratings

**Element Types**: Player positions
- `id`: Position identifier (1 or 2)
- `plural_name`: Position name (Back Court / Front Court)
- `squad_select`: How many to select for squad
- `squad_min_play`/`squad_max_play`: Playing limits
- `element_count`: Number of players in this position

**Game Settings**: Fantasy game configuration
- `squad_squadsize`: Total squad size (8)
- `squad_squadplay`: Number of players per gameweek (8)
- `squad_team_limit`: Max players per NBA team (4)
- `squad_total_spend`: Budget for squad (6000 = $600.0)
- `ui_currency_multiplier`: Display multiplier (10)
- `transfers_sell_on_fee`: Fee for selling players
- `timezone`: API timezone (UTC)

**Phases**: Game phases/periods
- `id`: Phase identifier
- `name`: Phase name
- `start_event`/`stop_event`: Event range for this phase

#### Cache Headers
```http
cache-control: max-age=300, stale-while-revalidate=3600
```

#### Use Cases
- Initialize application with all player and team data
- Get current gameweek information
- Build player selection interfaces
- Calculate team values and budgets
- Display league standings context

#### Notes
- This endpoint returns a large payload (~2-5MB)
- Cache the response for 5 minutes as indicated by headers
- Player IDs (`element.id`) are used across all other endpoints
- Prices are in tenths (600 = $60.0 in the UI)

---

### 2. Fixtures and Games

Get detailed information about NBA games, including results and player statistics.

```
GET /api/fixtures/?phase={phase_id}
```

#### Description
Returns fixture data for a specific phase, including game results, scores, player performance statistics, and venue information. Each fixture contains detailed per-game stats for players.

#### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| phase | integer | Optional | Phase ID (e.g., 4, 5). Filters fixtures by game phase. Omit to get all fixtures. |

#### Request Example
```
GET /api/fixtures/?phase=4
```

#### Response Structure
```json
[
  {
    "code": 22500156,
    "event": 14,
    "finished": true,
    "id": 95,
    "kickoff_time": "2025-11-04T00:00:00Z",
    "minutes": 48,
    "provisional_start_time": false,
    "started": true,
    "team_a": 18,
    "team_a_score": 125,
    "team_h": 3,
    "team_h_score": 109,
    "stats": [
      {
        "identifier": "points_scored",
        "a": [
          {"value": 25, "element": 357},
          {"value": 19, "element": 349}
        ],
        "h": [
          {"value": 25, "element": 45},
          {"value": 23, "element": 58}
        ]
      },
      {
        "identifier": "assists",
        "a": [
          {"value": 6, "element": 349},
          {"value": 5, "element": 357}
        ],
        "h": [
          {"value": 11, "element": 45},
          {"value": 6, "element": 43}
        ]
      },
      {
        "identifier": "rebounds",
        "a": [
          {"value": 15, "element": 371},
          {"value": 9, "element": 357}
        ],
        "h": [
          {"value": 12, "element": 64},
          {"value": 9, "element": 45}
        ]
      },
      {
        "identifier": "blocks",
        "a": [
          {"value": 3, "element": 371}
        ],
        "h": [
          {"value": 3, "element": 64}
        ]
      },
      {
        "identifier": "steals",
        "a": [
          {"value": 2, "element": 357},
          {"value": 1, "element": 349}
        ],
        "h": [
          {"value": 3, "element": 43},
          {"value": 2, "element": 45}
        ]
      }
    ],
    "team_h_difficulty": 3,
    "team_a_difficulty": 3,
    "pulse_id": 22500156,
    "arena_name": "Barclays Center",
    "arena_city": "Brooklyn",
    "arena_state": "New York"
  }
]
```

#### Response Fields

**Fixture Details**:
- `id`: Unique fixture identifier
- `code`: NBA game code
- `event`: Event/gameweek ID this fixture belongs to
- `kickoff_time`: ISO 8601 timestamp of game start
- `started`: Whether the game has started
- `finished`: Whether the game has ended
- `minutes`: Total minutes played (typically 48 for NBA)
- `team_h`: Home team ID (references `teams` from bootstrap)
- `team_a`: Away team ID
- `team_h_score`: Home team final score
- `team_a_score`: Away team final score
- `team_h_difficulty`: Difficulty rating for home team (1-5)
- `team_a_difficulty`: Difficulty rating for away team (1-5)

**Venue Information**:
- `arena_name`: Stadium name
- `arena_city`: City
- `arena_state`: State/province

**Stats**: Array of statistical categories with player performances
- `identifier`: Stat type (points_scored, assists, rebounds, blocks, steals, minutes)
- `a`: Array of away team player stats
- `h`: Array of home team player stats
- Each stat object contains:
  - `element`: Player ID (references `elements` from bootstrap)
  - `value`: Stat value for that player

**Available Stat Identifiers**:
- `points_scored`: Points scored
- `assists`: Assists
- `rebounds`: Total rebounds
- `blocks`: Blocks
- `steals`: Steals
- `minutes`: Minutes played

#### Cache Headers
```http
cache-control: max-age=300, stale-while-revalidate=3600
```

#### Use Cases
- Display game schedules and results
- Calculate player fantasy points from game stats
- Analyze player performance in specific games
- Build game-by-game player statistics
- Identify top performers in each statistical category

#### Notes
- Stats only include players who recorded a positive value in that category
- Player IDs in stats match the `id` field from bootstrap elements
- Finished games have complete stats; in-progress games may have partial data
- Times are in UTC timezone

---

### 3. Player/Element Summary

Get detailed information for a specific player including fixtures and historical performance.

```
GET /api/element-summary/{player_id}/
```

#### Description
Returns comprehensive data for an individual player, including upcoming fixtures, past game history, and historical season data. Essential for detailed player analysis and comparisons.

#### URL Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| player_id | integer | Yes | The element ID from bootstrap data (e.g., 410, 540) |

#### Request Example
```
GET /api/element-summary/410/
```

#### Response Structure
```json
{
  "fixtures": [
    {
      "id": 144,
      "code": 22500278,
      "team_h": 15,
      "team_a": 21,
      "team_h_score": null,
      "team_a_score": null,
      "event": 20,
      "finished": false,
      "minutes": 0,
      "provisional_start_time": false,
      "kickoff_time": "2025-11-09T23:00:00Z",
      "event_name": "Gameweek 3 - Day 7",
      "is_home": false,
      "difficulty": 3
    }
  ],
  "history": [
    {
      "element": 410,
      "fixture": 7,
      "opponent_team": 16,
      "total_points": 173,
      "was_home": true,
      "kickoff_time": "2025-10-24T23:30:00Z",
      "team_h_score": 102,
      "team_a_score": 93,
      "round": 3,
      "minutes": 34,
      "goals_scored": 0,
      "assists": 3,
      "clean_sheets": 0,
      "goals_conceded": 0,
      "own_goals": 0,
      "penalties_saved": 0,
      "penalties_missed": 0,
      "yellow_cards": 0,
      "red_cards": 0,
      "saves": 0,
      "bonus": 0,
      "bps": 0,
      "influence": "0.0",
      "creativity": "0.0",
      "threat": "0.0",
      "ict_index": "0.0",
      "starts": 1,
      "expected_goals": "0.00",
      "expected_assists": "0.00",
      "expected_goal_involvements": "0.00",
      "expected_goals_conceded": "0.00",
      "value": 600,
      "transfers_balance": 0,
      "selected": 5270638,
      "transfers_in": 0,
      "transfers_out": 0
    }
  ],
  "history_past": []
}
```

#### Response Fields

**Fixtures**: Upcoming games for this player
- `id`: Fixture ID
- `event`: Event/gameweek number
- `event_name`: Event display name
- `kickoff_time`: ISO 8601 timestamp
- `team_h`: Home team ID
- `team_a`: Away team ID
- `is_home`: Whether player's team is home
- `difficulty`: Fixture difficulty rating (1-5)
- `finished`: Whether game is complete
- `minutes`: Minutes played (0 for upcoming games)
- `team_h_score`/`team_a_score`: Final scores (null for upcoming)

**History**: Past game performance (current season)
- `element`: Player ID
- `fixture`: Fixture ID this performance is from
- `round`: Event/gameweek number
- `kickoff_time`: When the game occurred
- `opponent_team`: Opponent team ID
- `was_home`: Whether player was home
- `team_h_score`/`team_a_score`: Final scores
- `minutes`: Minutes played
- `total_points`: Fantasy points earned
- `goals_scored`: Points scored (basketball points)
- `assists`: Assists
- `starts`: Whether player started (1) or came off bench (0)
- `value`: Player's price at the time
- `selected`: How many users owned the player
- `transfers_in`/`transfers_out`: Transfer activity
- Statistics: clean_sheets, goals_conceded, own_goals, penalties, cards, saves, bonus, bps, influence, creativity, threat, ict_index, expected_* (many may be 0 or unused for NBA)

**History Past**: Previous season statistics
- Similar structure to current season history
- Empty array if player is new to the league

#### Cache Headers
```http
cache-control: max-age=60
```

#### Use Cases
- Analyze player form and recent performance
- View upcoming fixture difficulty
- Compare historical performance trends
- Calculate average points per game
- Identify home vs away performance differences
- Build player comparison tools
- Generate player cards and profiles

#### Notes
- Cache duration is shorter (60s) for more real-time data
- History is ordered chronologically
- Future fixtures show `finished: false` and null scores
- Player price (`value`) is historical in history entries
- Difficulty ratings help assess upcoming schedule strength

---

### 4. User Profile

Get the current authenticated user's profile and watched players.

```
GET /api/me/
```

#### Description
Returns information about the currently authenticated user, including their watched/favorited players. Requires authentication via session cookies.

#### Request Parameters
None

#### Authentication Required
Yes - requires valid session cookies from NBA ID login

#### Request Headers
```http
cookie: [session cookies from login]
referer: https://en.nbafantasy.nba.com/
```

#### Response Structure

**Unauthenticated**:
```json
{
  "player": null,
  "watched": []
}
```

**Authenticated**:
```json
{
  "player": {
    "id": 123456,
    "joined_time": "2024-10-15T10:30:00Z",
    "started_event": 1,
    "favourite_team": 5,
    "player_first_name": "John",
    "player_last_name": "Doe",
    "player_region_id": 1,
    "player_region_name": "USA",
    "player_region_iso_code_short": "US",
    "player_region_iso_code_long": "USA",
    "summary_overall_points": 15234,
    "summary_overall_rank": 42567,
    "summary_event_points": 0,
    "summary_event_rank": null,
    "current_event": 19,
    "leagues": {
      "classic": [],
      "h2h": [],
      "cup": {}
    },
    "name": "JohnDoe FC",
    "name_change_blocked": false,
    "kit": null,
    "last_deadline_bank": 50,
    "last_deadline_value": 5950,
    "last_deadline_total_transfers": 5
  },
  "watched": [410, 540, 261]
}
```

#### Response Fields

**Player**: User's fantasy team profile
- `id`: User's fantasy team ID
- `name`: Fantasy team name
- `joined_time`: When user created their team
- `started_event`: Which event they started in
- `favourite_team`: Favorite NBA team ID
- `player_first_name`/`player_last_name`: User's name
- `player_region_*`: User's region/country information
- `summary_overall_points`: Total points this season
- `summary_overall_rank`: Overall rank position
- `summary_event_points`: Points in current/last event
- `summary_event_rank`: Rank in current/last event
- `current_event`: Current active event
- `last_deadline_bank`: Remaining budget (in tenths)
- `last_deadline_value`: Total team value (in tenths)
- `last_deadline_total_transfers`: Number of transfers made
- `leagues`: User's league participation (classic, head-to-head, cups)

**Watched**: Array of player IDs
- List of element IDs that the user is watching/following
- Empty array if no players are watched

#### Cache Headers
```http
cache-control: no-cache, private
```

#### Use Cases
- Display user profile information
- Show user's watched players
- Display overall rank and points
- Personalize the user experience
- Implement watchlist features

#### Notes
- Returns minimal data when not authenticated
- Requires session cookies from web login
- No API key authentication available
- Private data is never cached

---

## Media Assets

### Player Headshots

Get player photos from the NBA CDN.

```
GET https://cdn.nba.com/headshots/nba/latest/520x380/{nba_player_code}.png
```

#### Parameters
- `nba_player_code`: The player's NBA code (from `element.code` in bootstrap data)

#### Example
```
https://cdn.nba.com/headshots/nba/latest/520x380/1628983.png
```

#### Available Sizes
- `260x190` - Small thumbnail
- `520x380` - Standard size (recommended)
- `1040x760` - High resolution

#### Notes
- Not all players have photos available
- Returns 404 if photo doesn't exist
- Images are PNG format with transparent backgrounds
- Cached aggressively by CDN

---

### Team Logos

Get NBA team logos from the NBA CDN.

```
GET https://cdn.nba.com/logos/nba/{team_id}/global/L/logo.svg
```

#### Parameters
- `team_id`: The team ID (from `team.pulse_id` in bootstrap data)

#### Example
```
https://cdn.nba.com/logos/nba/1610612746/global/L/logo.svg
```

#### Available Sizes
- `/S/` - Small
- `/L/` - Large (recommended)

#### Format
- SVG vector format for scalability
- Can also use PNG format by changing extension

#### Notes
- Logos are team-branded and trademarked
- SVG format recommended for responsive design
- Cached by CDN

---

## Data Relationships

### Entity Relationships

```
Bootstrap Static
├── Elements (Players)
│   ├── team → Teams.id
│   ├── element_type → Element_Types.id
│   └── code → (Used for player photos)
├── Teams
│   └── pulse_id → (Used for team logos)
├── Events (Gameweeks)
│   └── top_element → Elements.id
└── Element_Types (Positions)

Fixtures
├── team_h → Teams.id
├── team_a → Teams.id
├── event → Events.id
└── stats[].element → Elements.id

Element Summary
├── fixtures[].team_h → Teams.id
├── fixtures[].team_a → Teams.id
├── history[].fixture → Fixtures.id
└── history[].opponent_team → Teams.id
```

### Data Flow

1. **Initial Load**: Call `/api/bootstrap-static/` to get all reference data
2. **Player Details**: Call `/api/element-summary/{id}/` for specific players
3. **Game Data**: Call `/api/fixtures/?phase={phase}` for game results and stats
4. **User Data**: Call `/api/me/` for authenticated user information

---

## Error Responses

### HTTP Status Codes

| Status Code | Meaning | Description |
|------------|---------|-------------|
| 200 | OK | Request successful |
| 304 | Not Modified | Cached data is still valid |
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Authentication required |
| 404 | Not Found | Resource doesn't exist |
| 429 | Too Many Requests | Rate limit exceeded (if implemented) |
| 500 | Internal Server Error | Server error |
| 502 | Bad Gateway | Gateway error |
| 503 | Service Unavailable | Service temporarily unavailable |

### Error Response Format

```json
{
  "detail": "Error message description"
}
```

---

## Best Practices

### Caching
- **Respect cache headers**: Store responses for the indicated `max-age`
- **Use stale-while-revalidate**: Serve cached data while fetching fresh data in background
- **Conditional requests**: Use `If-None-Match` / `If-Modified-Since` headers

### Request Patterns
1. **Bootstrap first**: Always call `/api/bootstrap-static/` on application startup
2. **Cache reference data**: Store elements, teams, events locally
3. **Incremental updates**: Use player summaries and fixtures for fresh data
4. **Batch requests**: Don't call element-summary for all players; only as needed

### Performance
- **Minimize requests**: Bootstrap contains most needed data
- **Parallel requests**: Fetch fixtures and player details concurrently
- **Lazy load**: Only fetch player summaries when viewing player details
- **Compress responses**: Enable gzip/brotli compression in your HTTP client

### Data Synchronization
- **Bootstrap refresh**: Every 5 minutes during active play
- **Fixtures refresh**: Every 5 minutes when games are in progress
- **Player details**: Every 1 minute for players being actively viewed
- **User data**: On demand only (not cached)

---

## Code Examples

### JavaScript/Node.js

```javascript
// Using fetch API
const BASE_URL = 'https://en.nbafantasy.nba.com/api';

// Get all bootstrap data
async function getBootstrapData() {
  const response = await fetch(`${BASE_URL}/bootstrap-static/`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return await response.json();
}

// Get player details
async function getPlayerSummary(playerId) {
  const response = await fetch(`${BASE_URL}/element-summary/${playerId}/`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return await response.json();
}

// Get fixtures for a phase
async function getFixtures(phaseId) {
  const url = phaseId
    ? `${BASE_URL}/fixtures/?phase=${phaseId}`
    : `${BASE_URL}/fixtures/`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return await response.json();
}

// Example usage
async function analyzePlayer(playerId) {
  // Get all game data
  const bootstrap = await getBootstrapData();

  // Find player in elements array
  const player = bootstrap.elements.find(el => el.id === playerId);
  if (!player) throw new Error('Player not found');

  // Get detailed player data
  const summary = await getPlayerSummary(playerId);

  // Calculate average points from history
  const avgPoints = summary.history.reduce((sum, game) =>
    sum + game.total_points, 0) / summary.history.length;

  console.log(`${player.first_name} ${player.second_name}`);
  console.log(`Team: ${bootstrap.teams.find(t => t.id === player.team).name}`);
  console.log(`Price: $${player.now_cost / 10}`);
  console.log(`Total Points: ${player.total_points}`);
  console.log(`Avg Points/Game: ${avgPoints.toFixed(1)}`);
  console.log(`Next ${summary.fixtures.length} fixtures:`,
    summary.fixtures.map(f => f.event_name));
}
```

### Python

```python
import requests
from typing import Dict, List, Optional

BASE_URL = "https://en.nbafantasy.nba.com/api"

class NBAFantasyAPI:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
            'Referer': 'https://en.nbafantasy.nba.com/'
        })

    def get_bootstrap(self) -> Dict:
        """Get all bootstrap static data"""
        response = self.session.get(f"{BASE_URL}/bootstrap-static/")
        response.raise_for_status()
        return response.json()

    def get_player_summary(self, player_id: int) -> Dict:
        """Get detailed player information"""
        response = self.session.get(f"{BASE_URL}/element-summary/{player_id}/")
        response.raise_for_status()
        return response.json()

    def get_fixtures(self, phase: Optional[int] = None) -> List[Dict]:
        """Get fixtures, optionally filtered by phase"""
        url = f"{BASE_URL}/fixtures/"
        params = {'phase': phase} if phase else {}
        response = self.session.get(url, params=params)
        response.raise_for_status()
        return response.json()

    def get_top_scorers(self, limit: int = 10) -> List[Dict]:
        """Get top scoring players"""
        bootstrap = self.get_bootstrap()
        players = bootstrap['elements']

        # Sort by total points
        sorted_players = sorted(
            players,
            key=lambda p: p['total_points'],
            reverse=True
        )

        return sorted_players[:limit]

# Example usage
api = NBAFantasyAPI()

# Get bootstrap data
data = api.get_bootstrap()
print(f"Total players: {len(data['elements'])}")
print(f"Total teams: {len(data['teams'])}")

# Get top 10 players
top_players = api.get_top_scorers(10)
for i, player in enumerate(top_players, 1):
    print(f"{i}. {player['web_name']}: {player['total_points']} pts")

# Analyze a specific player
player_id = 410  # Shai Gilgeous-Alexander
summary = api.get_player_summary(player_id)
print(f"\nGames played: {len(summary['history'])}")
print(f"Upcoming fixtures: {len(summary['fixtures'])}")
```

### cURL

```bash
# Get bootstrap data
curl -H "User-Agent: Mozilla/5.0" \
     -H "Referer: https://en.nbafantasy.nba.com/" \
     "https://en.nbafantasy.nba.com/api/bootstrap-static/" | jq

# Get player summary
curl -H "User-Agent: Mozilla/5.0" \
     "https://en.nbafantasy.nba.com/api/element-summary/410/" | jq

# Get fixtures for phase 4
curl "https://en.nbafantasy.nba.com/api/fixtures/?phase=4" | jq

# Get player photo
curl -o player.png "https://cdn.nba.com/headshots/nba/latest/520x380/1628983.png"

# Get team logo
curl -o team.svg "https://cdn.nba.com/logos/nba/1610612746/global/L/logo.svg"
```

---

## Changelog

**2025-11-08**: Initial documentation
- Documented all public endpoints
- Added code examples
- Documented data structures and relationships
- Added best practices and usage patterns

---

## Support & Resources

### Official Site
- Website: https://en.nbafantasy.nba.com/
- NBA Official: https://www.nba.com/

### Community
- This API is undocumented and unofficial
- Use at your own risk
- No guaranteed uptime or stability
- Subject to change without notice

### Legal
- All NBA trademarks, team names, and logos are property of the NBA
- Player data and statistics are property of the NBA
- For commercial use, contact the NBA for licensing
- Respect rate limits and server resources

---

## Appendix

### Glossary

- **Element**: A player in the fantasy game
- **Event**: A gameweek or game day
- **Fixture**: An NBA game/match
- **Bootstrap**: Initial data load with all reference information
- **Phase**: A multi-event period in the fantasy season
- **Chip**: A special power-up that can be used once (Bench Boost, Triple Captain, etc.)
- **GW**: Gameweek
- **BC**: Back Court (Guard position)
- **FC**: Front Court (Forward/Center position)
- **ICT**: Influence, Creativity, Threat index
- **BPS**: Bonus Point System

### Common Player Statuses

- `a` - Available (healthy and available to play)
- `d` - Doubtful (questionable for next game)
- `i` - Injured (out due to injury)
- `u` - Unavailable (out for other reasons)
- `s` - Suspended (serving suspension)
- `n` - Not in squad

### Fantasy Scoring (Approximate)

Fantasy points are calculated from real NBA statistics:
- Points scored: Various point values
- Assists: Points per assist
- Rebounds: Points per rebound
- Steals: Points per steal
- Blocks: Points per block
- Turnovers: Negative points
- Minutes played: Bonus for minutes thresholds

*Note: Exact scoring formula may vary and is subject to change.*

---

*Last updated: 2025-11-08*
*API Base URL: https://en.nbafantasy.nba.com/api/*
*Documentation Version: 1.0*
