# NBA Fantasy API Request Examples

This document provides practical examples of how to make requests to the NBA Fantasy API using different tools and programming languages.

## Table of Contents
- [Using cURL](#using-curl)
- [Using JavaScript/Node.js](#using-javascriptnodejs)
- [Using Python](#using-python)
- [Using Python with Requests Library](#using-python-with-requests-library)
- [Using HTTP Client Libraries](#using-http-client-libraries)

---

## Using cURL

### Bootstrap Static Data

```bash
# Basic request
curl "https://en.nbafantasy.nba.com/api/bootstrap-static/"

# With headers (recommended)
curl -H "User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)" \
     -H "Referer: https://en.nbafantasy.nba.com/" \
     "https://en.nbafantasy.nba.com/api/bootstrap-static/"

# Save to file
curl -H "User-Agent: Mozilla/5.0" \
     "https://en.nbafantasy.nba.com/api/bootstrap-static/" \
     -o bootstrap.json

# Pretty print with jq
curl -s "https://en.nbafantasy.nba.com/api/bootstrap-static/" | jq .

# Get just player count
curl -s "https://en.nbafantasy.nba.com/api/bootstrap-static/" | \
     jq '.elements | length'

# Get top 10 players by total points
curl -s "https://en.nbafantasy.nba.com/api/bootstrap-static/" | \
     jq '.elements | sort_by(-.total_points) | .[0:10] |
         .[] | {name: .web_name, points: .total_points, price: .now_cost}'
```

### Fixtures

```bash
# Get all fixtures
curl "https://en.nbafantasy.nba.com/api/fixtures/"

# Get fixtures for specific phase
curl "https://en.nbafantasy.nba.com/api/fixtures/?phase=4"

# Get only finished fixtures
curl -s "https://en.nbafantasy.nba.com/api/fixtures/" | \
     jq '.[] | select(.finished == true)'

# Get upcoming fixtures
curl -s "https://en.nbafantasy.nba.com/api/fixtures/" | \
     jq '.[] | select(.finished == false)'
```

### Player Summary

```bash
# Get specific player details (ID 410 = Shai Gilgeous-Alexander)
curl "https://en.nbafantasy.nba.com/api/element-summary/410/"

# Get player's upcoming fixtures
curl -s "https://en.nbafantasy.nba.com/api/element-summary/410/" | \
     jq '.fixtures'

# Get player's history
curl -s "https://en.nbafantasy.nba.com/api/element-summary/410/" | \
     jq '.history'

# Calculate average points from history
curl -s "https://en.nbafantasy.nba.com/api/element-summary/410/" | \
     jq '.history | map(.total_points) | add / length'
```

### User Profile

```bash
# Get current user profile (requires authentication cookies)
curl -b cookies.txt "https://en.nbafantasy.nba.com/api/me/"

# Get watched players
curl -s -b cookies.txt "https://en.nbafantasy.nba.com/api/me/" | \
     jq '.watched'
```

### Media Assets

```bash
# Download player photo
curl "https://cdn.nba.com/headshots/nba/latest/520x380/1628983.png" \
     -o player_1628983.png

# Download team logo
curl "https://cdn.nba.com/logos/nba/1610612746/global/L/logo.svg" \
     -o team_logo.svg
```

---

## Using JavaScript/Node.js

### Basic Fetch API

```javascript
const BASE_URL = 'https://en.nbafantasy.nba.com/api';

// Get bootstrap data
async function getBootstrap() {
  const response = await fetch(`${BASE_URL}/bootstrap-static/`);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  return await response.json();
}

// Get fixtures
async function getFixtures(phase = null) {
  const url = phase
    ? `${BASE_URL}/fixtures/?phase=${phase}`
    : `${BASE_URL}/fixtures/`;
  const response = await fetch(url);
  return await response.json();
}

// Get player summary
async function getPlayerSummary(playerId) {
  const response = await fetch(`${BASE_URL}/element-summary/${playerId}/`);
  return await response.json();
}

// Usage
(async () => {
  try {
    const bootstrap = await getBootstrap();
    console.log(`Total players: ${bootstrap.elements.length}`);
    console.log(`Total teams: ${bootstrap.teams.length}`);

    // Get top scorer
    const topScorer = bootstrap.elements.reduce((max, player) =>
      player.total_points > max.total_points ? player : max
    );
    console.log(`Top scorer: ${topScorer.web_name} (${topScorer.total_points} pts)`);

  } catch (error) {
    console.error('Error:', error.message);
  }
})();
```

### With Error Handling and Caching

```javascript
const BASE_URL = 'https://en.nbafantasy.nba.com/api';

class NBAFantasyAPI {
  constructor() {
    this.cache = new Map();
  }

  async fetch(endpoint, cacheTime = 300000) { // 5 min default
    const cacheKey = endpoint;
    const cached = this.cache.get(cacheKey);

    // Return cached data if still valid
    if (cached && Date.now() - cached.timestamp < cacheTime) {
      console.log(`Cache hit: ${endpoint}`);
      return cached.data;
    }

    console.log(`Fetching: ${endpoint}`);
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        'Referer': 'https://en.nbafantasy.nba.com/'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    // Cache the result
    this.cache.set(cacheKey, {
      data,
      timestamp: Date.now()
    });

    return data;
  }

  async getBootstrap() {
    return this.fetch('/bootstrap-static/', 300000); // 5 min cache
  }

  async getFixtures(phase = null) {
    const endpoint = phase ? `/fixtures/?phase=${phase}` : '/fixtures/';
    return this.fetch(endpoint, 300000);
  }

  async getPlayerSummary(playerId) {
    return this.fetch(`/element-summary/${playerId}/`, 60000); // 1 min cache
  }

  async getPlayerByName(name) {
    const bootstrap = await this.getBootstrap();
    const nameLower = name.toLowerCase();
    return bootstrap.elements.find(el =>
      el.web_name.toLowerCase().includes(nameLower) ||
      el.first_name.toLowerCase().includes(nameLower) ||
      el.second_name.toLowerCase().includes(nameLower)
    );
  }

  async getTopPlayers(limit = 10, sortBy = 'total_points') {
    const bootstrap = await this.getBootstrap();
    return bootstrap.elements
      .sort((a, b) => b[sortBy] - a[sortBy])
      .slice(0, limit);
  }

  async getPlayerStats(playerId) {
    const bootstrap = await this.getBootstrap();
    const player = bootstrap.elements.find(el => el.id === playerId);
    const summary = await this.getPlayerSummary(playerId);
    const team = bootstrap.teams.find(t => t.id === player.team);

    // Calculate averages from history
    const history = summary.history;
    const avgPoints = history.reduce((sum, h) => sum + h.total_points, 0) / history.length;
    const avgMinutes = history.reduce((sum, h) => sum + h.minutes, 0) / history.length;

    return {
      name: `${player.first_name} ${player.second_name}`,
      team: team.name,
      position: player.element_type === 1 ? 'Back Court' : 'Front Court',
      price: player.now_cost / 10,
      totalPoints: player.total_points,
      avgPointsPerGame: avgPoints.toFixed(1),
      avgMinutes: avgMinutes.toFixed(1),
      gamesPlayed: history.length,
      upcomingFixtures: summary.fixtures.length
    };
  }
}

// Usage example
(async () => {
  const api = new NBAFantasyAPI();

  // Find player by name
  const player = await api.getPlayerByName('Alexander');
  console.log(`Found: ${player.first_name} ${player.second_name}`);

  // Get detailed stats
  const stats = await api.getPlayerStats(player.id);
  console.log(stats);

  // Get top 10 players
  const top10 = await api.getTopPlayers(10);
  console.log('\nTop 10 Players:');
  top10.forEach((p, i) => {
    console.log(`${i+1}. ${p.web_name} - ${p.total_points} pts ($${p.now_cost/10})`);
  });
})();
```

---

## Using Python

### Basic urllib

```python
import urllib.request
import json

BASE_URL = "https://en.nbafantasy.nba.com/api"

def get_bootstrap():
    """Get bootstrap static data"""
    url = f"{BASE_URL}/bootstrap-static/"
    with urllib.request.urlopen(url) as response:
        return json.loads(response.read())

def get_fixtures(phase=None):
    """Get fixtures, optionally filtered by phase"""
    url = f"{BASE_URL}/fixtures/"
    if phase:
        url += f"?phase={phase}"
    with urllib.request.urlopen(url) as response:
        return json.loads(response.read())

def get_player_summary(player_id):
    """Get player summary"""
    url = f"{BASE_URL}/element-summary/{player_id}/"
    with urllib.request.urlopen(url) as response:
        return json.loads(response.read())

# Usage
if __name__ == "__main__":
    # Get bootstrap data
    bootstrap = get_bootstrap()
    print(f"Total players: {len(bootstrap['elements'])}")
    print(f"Total teams: {len(bootstrap['teams'])}")

    # Find top scorer
    top_scorer = max(bootstrap['elements'], key=lambda x: x['total_points'])
    print(f"Top scorer: {top_scorer['web_name']} ({top_scorer['total_points']} pts)")
```

---

## Using Python with Requests Library

### Simple Implementation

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

    def get_fixtures(self, phase: Optional[int] = None) -> List[Dict]:
        """Get fixtures, optionally filtered by phase"""
        url = f"{BASE_URL}/fixtures/"
        params = {'phase': phase} if phase else {}
        response = self.session.get(url, params=params)
        response.raise_for_status()
        return response.json()

    def get_player_summary(self, player_id: int) -> Dict:
        """Get detailed player information"""
        response = self.session.get(f"{BASE_URL}/element-summary/{player_id}/")
        response.raise_for_status()
        return response.json()

# Usage
api = NBAFantasyAPI()

# Get data
bootstrap = api.get_bootstrap()
print(f"Total players: {len(bootstrap['elements'])}")

# Get specific player
player_id = 410  # Shai Gilgeous-Alexander
summary = api.get_player_summary(player_id)
print(f"Upcoming fixtures: {len(summary['fixtures'])}")
```

### Advanced Implementation with Caching

```python
import requests
from typing import Dict, List, Optional
from datetime import datetime, timedelta
from functools import wraps
import pickle
import os

BASE_URL = "https://en.nbafantasy.nba.com/api"

def cache_result(cache_time_seconds: int = 300):
    """Decorator to cache function results"""
    def decorator(func):
        cache_dir = ".cache"
        os.makedirs(cache_dir, exist_ok=True)

        @wraps(func)
        def wrapper(*args, **kwargs):
            # Create cache key from function name and arguments
            cache_key = f"{func.__name__}_{str(args)}_{str(kwargs)}"
            cache_file = os.path.join(cache_dir, f"{cache_key}.pkl")

            # Check if cached file exists and is recent
            if os.path.exists(cache_file):
                file_time = datetime.fromtimestamp(os.path.getmtime(cache_file))
                if datetime.now() - file_time < timedelta(seconds=cache_time_seconds):
                    with open(cache_file, 'rb') as f:
                        print(f"Cache hit: {func.__name__}")
                        return pickle.load(f)

            # Call function and cache result
            print(f"Fetching: {func.__name__}")
            result = func(*args, **kwargs)

            with open(cache_file, 'wb') as f:
                pickle.dump(result, f)

            return result
        return wrapper
    return decorator

class NBAFantasyAPI:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
            'Referer': 'https://en.nbafantasy.nba.com/'
        })

    @cache_result(cache_time_seconds=300)  # 5 minutes
    def get_bootstrap(self) -> Dict:
        """Get all bootstrap static data"""
        response = self.session.get(f"{BASE_URL}/bootstrap-static/")
        response.raise_for_status()
        return response.json()

    @cache_result(cache_time_seconds=300)
    def get_fixtures(self, phase: Optional[int] = None) -> List[Dict]:
        """Get fixtures, optionally filtered by phase"""
        url = f"{BASE_URL}/fixtures/"
        params = {'phase': phase} if phase else {}
        response = self.session.get(url, params=params)
        response.raise_for_status()
        return response.json()

    @cache_result(cache_time_seconds=60)  # 1 minute
    def get_player_summary(self, player_id: int) -> Dict:
        """Get detailed player information"""
        response = self.session.get(f"{BASE_URL}/element-summary/{player_id}/")
        response.raise_for_status()
        return response.json()

    def find_player_by_name(self, name: str) -> Optional[Dict]:
        """Find a player by name (case-insensitive)"""
        bootstrap = self.get_bootstrap()
        name_lower = name.lower()

        for player in bootstrap['elements']:
            if (name_lower in player['web_name'].lower() or
                name_lower in player['first_name'].lower() or
                name_lower in player['second_name'].lower()):
                return player
        return None

    def get_top_players(self, limit: int = 10, sort_by: str = 'total_points') -> List[Dict]:
        """Get top N players sorted by specified field"""
        bootstrap = self.get_bootstrap()
        sorted_players = sorted(
            bootstrap['elements'],
            key=lambda x: x[sort_by],
            reverse=True
        )
        return sorted_players[:limit]

    def get_player_stats(self, player_id: int) -> Dict:
        """Get comprehensive player statistics"""
        bootstrap = self.get_bootstrap()
        player = next(el for el in bootstrap['elements'] if el['id'] == player_id)
        summary = self.get_player_summary(player_id)
        team = next(t for t in bootstrap['teams'] if t['id'] == player['team'])

        # Calculate averages
        history = summary['history']
        avg_points = sum(h['total_points'] for h in history) / len(history) if history else 0
        avg_minutes = sum(h['minutes'] for h in history) / len(history) if history else 0

        # Home vs Away splits
        home_games = [h for h in history if h['was_home']]
        away_games = [h for h in history if not h['was_home']]

        home_avg = sum(h['total_points'] for h in home_games) / len(home_games) if home_games else 0
        away_avg = sum(h['total_points'] for h in away_games) / len(away_games) if away_games else 0

        return {
            'id': player['id'],
            'name': f"{player['first_name']} {player['second_name']}",
            'web_name': player['web_name'],
            'team': team['name'],
            'team_short': team['short_name'],
            'position': 'Back Court' if player['element_type'] == 1 else 'Front Court',
            'price': player['now_cost'] / 10,
            'total_points': player['total_points'],
            'avg_points_per_game': round(avg_points, 1),
            'avg_minutes': round(avg_minutes, 1),
            'games_played': len(history),
            'home_avg': round(home_avg, 1),
            'away_avg': round(away_avg, 1),
            'upcoming_fixtures': len(summary['fixtures']),
            'ownership_pct': float(player['selected_by_percent']),
            'form': float(player['form']) if player['form'] else 0
        }

    def get_team_players(self, team_id: int) -> List[Dict]:
        """Get all players from a specific team"""
        bootstrap = self.get_bootstrap()
        return [p for p in bootstrap['elements'] if p['team'] == team_id]

    def get_best_value_players(self, limit: int = 10) -> List[Dict]:
        """Get players with best points per cost ratio"""
        bootstrap = self.get_bootstrap()

        # Calculate value (points per cost)
        players_with_value = []
        for player in bootstrap['elements']:
            if player['now_cost'] > 0:
                value = player['total_points'] / player['now_cost']
                players_with_value.append({
                    **player,
                    'value': value
                })

        # Sort by value
        sorted_players = sorted(
            players_with_value,
            key=lambda x: x['value'],
            reverse=True
        )

        return sorted_players[:limit]

# Usage examples
if __name__ == "__main__":
    api = NBAFantasyAPI()

    # Example 1: Find player by name
    print("=" * 50)
    print("Finding player...")
    player = api.find_player_by_name("Alexander")
    if player:
        print(f"Found: {player['first_name']} {player['second_name']}")
        print(f"Team ID: {player['team']}, Price: ${player['now_cost']/10}")

    # Example 2: Get detailed stats
    print("\n" + "=" * 50)
    print("Getting player stats...")
    stats = api.get_player_stats(410)  # Shai Gilgeous-Alexander
    print(f"Name: {stats['name']}")
    print(f"Team: {stats['team']}")
    print(f"Position: {stats['position']}")
    print(f"Price: ${stats['price']}")
    print(f"Total Points: {stats['total_points']}")
    print(f"Avg Points/Game: {stats['avg_points_per_game']}")
    print(f"Home Avg: {stats['home_avg']}, Away Avg: {stats['away_avg']}")

    # Example 3: Top 10 players
    print("\n" + "=" * 50)
    print("Top 10 Players by Total Points:")
    top10 = api.get_top_players(10)
    for i, p in enumerate(top10, 1):
        print(f"{i:2d}. {p['web_name']:20s} - {p['total_points']:4d} pts (${p['now_cost']/10:.1f})")

    # Example 4: Best value players
    print("\n" + "=" * 50)
    print("Top 10 Best Value Players (Points/Cost):")
    best_value = api.get_best_value_players(10)
    for i, p in enumerate(best_value, 1):
        print(f"{i:2d}. {p['web_name']:20s} - {p['value']:.2f} pts/$ ({p['total_points']} pts @ ${p['now_cost']/10:.1f})")

    # Example 5: Team players
    print("\n" + "=" * 50)
    print("Oklahoma City Thunder Players:")
    okc_players = api.get_team_players(18)  # OKC team ID
    for p in sorted(okc_players, key=lambda x: x['total_points'], reverse=True)[:5]:
        print(f"  {p['web_name']:20s} - {p['total_points']:4d} pts (${p['now_cost']/10:.1f})")
```

---

## Using HTTP Client Libraries

### Axios (JavaScript)

```javascript
const axios = require('axios');

const BASE_URL = 'https://en.nbafantasy.nba.com/api';

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    'Referer': 'https://en.nbafantasy.nba.com/'
  }
});

async function getBootstrap() {
  const response = await client.get('/bootstrap-static/');
  return response.data;
}

async function getFixtures(phase = null) {
  const params = phase ? { phase } : {};
  const response = await client.get('/fixtures/', { params });
  return response.data;
}

async function getPlayerSummary(playerId) {
  const response = await client.get(`/element-summary/${playerId}/`);
  return response.data;
}

// Usage
(async () => {
  try {
    const bootstrap = await getBootstrap();
    console.log(`Total players: ${bootstrap.elements.length}`);
  } catch (error) {
    console.error('Error:', error.message);
  }
})();
```

### httpx (Python - async)

```python
import httpx
import asyncio
from typing import Dict, List, Optional

BASE_URL = "https://en.nbafantasy.nba.com/api"

class AsyncNBAFantasyAPI:
    def __init__(self):
        self.client = httpx.AsyncClient(
            headers={
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
                'Referer': 'https://en.nbafantasy.nba.com/'
            }
        )

    async def close(self):
        await self.client.aclose()

    async def get_bootstrap(self) -> Dict:
        response = await self.client.get(f"{BASE_URL}/bootstrap-static/")
        response.raise_for_status()
        return response.json()

    async def get_fixtures(self, phase: Optional[int] = None) -> List[Dict]:
        url = f"{BASE_URL}/fixtures/"
        params = {'phase': phase} if phase else {}
        response = await self.client.get(url, params=params)
        response.raise_for_status()
        return response.json()

    async def get_player_summary(self, player_id: int) -> Dict:
        response = await self.client.get(f"{BASE_URL}/element-summary/{player_id}/")
        response.raise_for_status()
        return response.json()

# Usage
async def main():
    api = AsyncNBAFantasyAPI()

    try:
        # Fetch multiple things concurrently
        bootstrap, fixtures = await asyncio.gather(
            api.get_bootstrap(),
            api.get_fixtures(phase=4)
        )

        print(f"Total players: {len(bootstrap['elements'])}")
        print(f"Total fixtures: {len(fixtures)}")

    finally:
        await api.close()

# Run
asyncio.run(main())
```

---

## Error Handling Examples

### JavaScript

```javascript
async function fetchWithRetry(url, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url);

      if (!response.ok) {
        if (response.status === 429) {
          // Rate limited - wait and retry
          const waitTime = Math.pow(2, i) * 1000;
          console.log(`Rate limited. Waiting ${waitTime}ms...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();

    } catch (error) {
      if (i === maxRetries - 1) throw error;

      const waitTime = Math.pow(2, i) * 1000;
      console.log(`Error: ${error.message}. Retrying in ${waitTime}ms...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
}
```

### Python

```python
import requests
from requests.adapters import HTTPAdapter
from requests.packages.urllib3.util.retry import Retry

def create_session_with_retries():
    """Create a session with automatic retries"""
    session = requests.Session()

    retry_strategy = Retry(
        total=3,
        backoff_factor=1,
        status_forcelist=[429, 500, 502, 503, 504],
        method_whitelist=["HEAD", "GET", "OPTIONS"]
    )

    adapter = HTTPAdapter(max_retries=retry_strategy)
    session.mount("http://", adapter)
    session.mount("https://", adapter)

    return session

# Usage
session = create_session_with_retries()
response = session.get("https://en.nbafantasy.nba.com/api/bootstrap-static/")
data = response.json()
```

---

*NBA Fantasy API Request Examples*
*Last updated: 2025-11-08*
