# Discovered NBA Fantasy API Endpoints

**Discovery Date**: 2025-11-09
**Method**: Chrome DevTools MCP + Network Inspection
**Test User ID**: 14315

---

## Authentication

### Required Cookies

After successful login at `https://en.nbafantasy.nba.com/`, the following cookies are set and required for authenticated requests:

- Session cookies from NBA authentication system
- These cookies are automatically included when making requests from authenticated browser

---

## Discovered Endpoints

### 1. User Team/Roster Endpoint ✅ CRITICAL

**Endpoint**: `/api/my-team/{team_id}/`

**Method**: GET

**Authentication**: Required (cookies)

**URL Pattern**: `https://en.nbafantasy.nba.com/api/my-team/14315/`

**Cache Policy**:
- `cache-control: max-age=0, no-cache, no-store, must-revalidate, private`
- Always fresh data

**Response Structure**:

```json
{
  "picks": [
    {
      "element": 456,                    // Player ID (links to bootstrap-static)
      "position": 1,                     // Position in roster (1-10)
      "multiplier": 1,                   // 1 = starting, 0 = bench
      "is_captain": false,               // Captain status
      "is_vice_captain": false,          // Vice captain status
      "element_type": 1,                 // Position type (1 = Forward, 2 = Guard)
      "selling_price": 146,              // Current selling price (divide by 10 for $M)
      "purchase_price": 146              // Original purchase price (divide by 10 for $M)
    }
    // ... 9 more picks
  ],
  "picks_last_updated": "2025-11-09T04:57:50.478905Z",
  "chips": [
    {
      "id": 1,
      "status_for_entry": "available",   // available | played | unavailable
      "played_by_entry": [],             // Event IDs when used
      "name": "wildcard",
      "number": 1,
      "start_event": 2,
      "stop_event": 40,
      "chip_type": "transfer",
      "is_pending": false
    }
    // ... other chips
  ],
  "transfers": {
    "cost": 1000,                        // Cost in points (10 = 1 point)
    "status": "cost",
    "limit": 2,                          // Transfers allowed per gameweek
    "made": 2,                           // Transfers made this gameweek
    "bank": 16,                          // Money in bank (divide by 10 for $M)
    "value": 986                         // Total roster value (divide by 10 for $M)
  }
}
```

**Key Fields**:
- `picks[]` - Array of 10 players in roster
- `picks[].element` - Player ID that maps to `elements[]` in bootstrap-static
- `picks[].position` - Order in roster (1-5 = starting, 6-10 = bench)
- `picks[].multiplier` - 1 for starting lineup, 0 for bench
- `picks[].selling_price` - Current value (÷10 for millions)
- `transfers.bank` - Money available for transfers
- `transfers.value` - Total squad value

**Usage**:
```typescript
// Get team_id from /api/me/ first
const teamId = userProfile.player; // Returns team ID when authenticated
const rosterResponse = await fetch(`https://en.nbafantasy.nba.com/api/my-team/${teamId}/`);
const rosterData = await rosterResponse.json();

// Map player IDs to full player data
const playerIds = rosterData.picks.map(pick => pick.element);
const bootstrapData = await fetch('https://en.nbafantasy.nba.com/api/bootstrap-static/');
const allPlayers = bootstrapData.elements;
const rosterPlayers = allPlayers.filter(p => playerIds.includes(p.id));
```

---

### 2. User Entry/Profile Endpoint ✅ VERIFIED

**Endpoint**: `/api/entry/{team_id}/`

**Method**: GET

**Authentication**: Required (cookies)

**URL Pattern**: `https://en.nbafantasy.nba.com/api/entry/14315/`

**Cache Policy**:
- `cache-control: max-age=0, no-cache, no-store, must-revalidate`
- `edge-control: max-age=1209600` (2 weeks on edge)

**Response Structure**:

```json
{
  "id": 14315,
  "joined_time": "2025-10-16T08:00:28.080080Z",
  "started_event": 1,
  "favourite_team": 27,                       // San Antonio Spurs
  "player_first_name": "Dima",
  "player_last_name": "Gonikman",
  "player_region_id": 102,
  "player_region_name": "Israel",
  "player_region_iso_code_short": "IL",
  "player_region_iso_code_long": "ISR",
  "years_active": 1,
  "summary_overall_points": 27410,            // Total points (divide by 10)
  "summary_overall_rank": 8880,
  "summary_event_points": 1960,               // Last event points (divide by 10)
  "summary_event_rank": 11630,
  "current_event": 19,                        // Current gameweek number
  "leagues": {
    "classic": [
      {
        "id": 27,
        "name": "San Antonio Spurs",
        "entry_rank": 690,
        "entry_last_rank": 705,
        "rank_count": 3176,
        "entry_percentile_rank": 25
      }
      // ... more leagues
    ]
  },
  "name": "Rubiks",                           // Team name
  "entered_events": [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19],
  "last_deadline_bank": 16,                   // Money in bank (÷10)
  "last_deadline_value": 1002,                // Squad value (÷10)
  "last_deadline_total_transfers": 7
}
```

**Key Fields**:
- `id` - Team ID (used for other endpoints)
- `current_event` - Current gameweek number (CRITICAL for weekly games calculation)
- `summary_overall_points` - Total fantasy points (÷10)
- `summary_overall_rank` - Overall rank
- `name` - User's team name
- `last_deadline_bank` - Available budget
- `last_deadline_value` - Squad value

**Usage**:
```typescript
const entryData = await fetch(`https://en.nbafantasy.nba.com/api/entry/${teamId}/`);
const currentGameweek = entryData.current_event;
```

---

### 3. User Profile Endpoint (Minimal) ✅ VERIFIED

**Endpoint**: `/api/me/`

**Method**: GET

**Authentication**: Required (cookies)

**URL Pattern**: `https://en.nbafantasy.nba.com/api/me/`

**Response When Not Authenticated**:
```json
{
  "player": null,
  "watched": []
}
```

**Response When Authenticated**:
```json
{
  "player": 14315,              // Team ID
  "watched": [456, 419, 540]    // Array of watched player IDs
}
```

**Key Fields**:
- `player` - User's team ID (null if not authenticated)
- `watched[]` - List of player IDs user is watching

**Usage**:
```typescript
// Check authentication and get team ID
const meResponse = await fetch('https://en.nbafantasy.nba.com/api/me/');
const { player: teamId } = await meResponse.json();

if (teamId === null) {
  // User not authenticated
  throw new Error('Authentication required');
}

// Use teamId for subsequent requests
```

---

## Public Endpoints (Previously Documented)

These endpoints work without authentication:

### 4. Bootstrap Static Data

**Endpoint**: `/api/bootstrap-static/`
**Cache**: 5 minutes
**Contains**: All players, teams, events, game settings

### 5. Player Summary

**Endpoint**: `/api/element-summary/{player_id}/`
**Cache**: 1 minute
**Contains**: Player game history, fixtures

### 6. Fixtures

**Endpoint**: `/api/fixtures/`
**Optional Query**: `?phase={phase_id}`
**Cache**: 5 minutes
**Contains**: All team fixtures, results

---

## Authentication Flow

### Step 1: Login via Browser Automation

```typescript
import puppeteer from 'puppeteer';

async function authenticateUser(email: string, password: string) {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  // Navigate to login page
  await page.goto('https://en.nbafantasy.nba.com/');

  // Fill in credentials
  await page.type('input[type="email"]', email);
  await page.type('input[type="password"]', password);

  // Click login
  await page.click('button[type="submit"]');

  // Wait for navigation
  await page.waitForNavigation();

  // Extract cookies
  const cookies = await page.cookies();

  await browser.close();

  return cookies;
}
```

### Step 2: Verify Authentication

```typescript
async function verifyAuthentication(cookies: Cookie[]) {
  const response = await fetch('https://en.nbafantasy.nba.com/api/me/', {
    headers: {
      'Cookie': cookies.map(c => `${c.name}=${c.value}`).join('; ')
    }
  });

  const data = await response.json();
  return data.player !== null; // true if authenticated
}
```

### Step 3: Get Team ID

```typescript
async function getTeamId(cookies: Cookie[]): Promise<number> {
  const response = await fetch('https://en.nbafantasy.nba.com/api/me/', {
    headers: {
      'Cookie': cookies.map(c => `${c.name}=${c.value}`).join('; ')
    }
  });

  const data = await response.json();

  if (data.player === null) {
    throw new Error('Not authenticated');
  }

  return data.player;
}
```

### Step 4: Fetch Roster

```typescript
async function getUserRoster(teamId: number, cookies: Cookie[]) {
  const response = await fetch(
    `https://en.nbafantasy.nba.com/api/my-team/${teamId}/`,
    {
      headers: {
        'Cookie': cookies.map(c => `${c.name}=${c.value}`).join('; ')
      }
    }
  );

  return await response.json();
}
```

---

## Data Mapping Examples

### Example 1: Getting Full Roster with Player Details

```typescript
async function getFullRoster(teamId: number, cookies: Cookie[]) {
  // 1. Get roster (player IDs only)
  const rosterData = await getUserRoster(teamId, cookies);

  // 2. Get all players data
  const bootstrapResponse = await fetch('https://en.nbafantasy.nba.com/api/bootstrap-static/');
  const bootstrap = await bootstrapResponse.json();

  // 3. Map roster picks to full player objects
  const fullRoster = rosterData.picks.map(pick => {
    const player = bootstrap.elements.find(p => p.id === pick.element);
    return {
      ...player,
      rosterPosition: pick.position,
      isStarting: pick.multiplier === 1,
      isCaptain: pick.is_captain,
      sellingPrice: pick.selling_price / 10,
      purchasePrice: pick.purchase_price / 10
    };
  });

  return fullRoster;
}
```

### Example 2: Getting Current Gameweek

```typescript
async function getCurrentGameweek(teamId: number, cookies: Cookie[]): Promise<number> {
  const response = await fetch(
    `https://en.nbafantasy.nba.com/api/entry/${teamId}/`,
    {
      headers: {
        'Cookie': cookies.map(c => `${c.name}=${c.value}`).join('; ')
      }
    }
  );

  const data = await response.json();
  return data.current_event;
}
```

### Example 3: Calculating Weekly Games

```typescript
async function getWeeklyGamesForPlayer(
  playerId: number,
  teamId: number,
  cookies: Cookie[]
) {
  // Get player's team ID from bootstrap
  const bootstrap = await fetch('https://en.nbafantasy.nba.com/api/bootstrap-static/');
  const bootstrapData = await bootstrap.json();
  const player = bootstrapData.elements.find(p => p.id === playerId);
  const playerTeamId = player.team;

  // Get current gameweek
  const currentEvent = await getCurrentGameweek(teamId, cookies);

  // Get fixtures
  const fixturesResponse = await fetch('https://en.nbafantasy.nba.com/api/fixtures/');
  const fixtures = await fixturesResponse.json();

  // Filter to player's team in current gameweek
  const weekFixtures = fixtures.filter(f =>
    f.event === currentEvent &&
    (f.team_h === playerTeamId || f.team_a === playerTeamId)
  );

  // Calculate totals
  const totalGames = weekFixtures.length;
  const gamesLeft = weekFixtures.filter(f => !f.finished).length;

  return {
    totalGamesThisWeek: totalGames,
    gamesLeftThisWeek: gamesLeft,
    fixtures: weekFixtures
  };
}
```

---

## Implementation Notes

### Cookie Management

Cookies should be:
1. Extracted after successful Puppeteer login
2. Stored securely in memory or encrypted file
3. Included in all authenticated requests
4. Refreshed when expired (detect via `/api/me/` returning `player: null`)

### Rate Limiting

- No explicit rate limits documented
- Be respectful: don't spam endpoints
- Use caching to minimize requests
- Follow cache-control headers

### Error Handling

**401 Unauthorized**: Cookies expired, re-authenticate
**403 Forbidden**: Invalid cookies or permissions issue
**404 Not Found**: Invalid team ID or endpoint
**500 Server Error**: NBA API issue, retry with backoff

### Data Freshness

- `/api/my-team/{id}/` - No cache, always fresh
- `/api/entry/{id}/` - 2-week edge cache, but fresh on origin
- `/api/bootstrap-static/` - 5 min cache
- `/api/element-summary/{id}/` - 1 min cache

---

## Security Considerations

### Credentials Storage

```env
# .env file (NEVER commit to git)
NBA_USERNAME=dima.g17@gmail.com
NBA_PASSWORD=TeamDuncan!2
```

### Cookie Storage

Option 1: Memory (session-based):
```typescript
let sessionCookies: Cookie[] | null = null;
```

Option 2: Encrypted file:
```typescript
import crypto from 'crypto';
import fs from 'fs';

function saveCookies(cookies: Cookie[], key: string) {
  const encrypted = encrypt(JSON.stringify(cookies), key);
  fs.writeFileSync('.cookies.enc', encrypted);
}
```

### API Key Rotation

- No API keys required
- Security relies on session cookies
- Implement automatic re-authentication on expiry

---

## Testing Strategy

### Mock Responses

Create fixtures for all endpoints:

```typescript
// __fixtures__/myTeamResponse.json
{
  "picks": [
    {
      "element": 456,
      "position": 1,
      "multiplier": 1,
      // ...
    }
  ]
}

// __tests__/rosterService.test.ts
import mockMyTeamResponse from '../__fixtures__/myTeamResponse.json';

jest.mock('node-fetch');
fetch.mockResolvedValue({
  json: async () => mockMyTeamResponse
});
```

### Integration Tests

1. Test authentication flow end-to-end
2. Verify cookie extraction
3. Test authenticated requests
4. Verify data mapping

---

## Phase 1 Completion Checklist

- [x] Discover roster endpoint structure
- [x] Document `/api/my-team/{id}/` response format
- [x] Document `/api/entry/{id}/` response format
- [x] Verify `/api/me/` authentication check
- [x] Document authentication flow
- [x] Create data mapping examples
- [ ] Implement authentication service
- [ ] Implement API client with cookies
- [ ] Test end-to-end flow
- [ ] Update implementation plan

---

**Discovery Complete**: All critical endpoints identified and documented.
**Next Step**: Implement authentication service in backend.
