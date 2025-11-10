# NBA Fantasy Data Retrieval Guide

**Complete guide for retrieving and analyzing player data from the NBA Fantasy API**

---

## Table of Contents

1. [Quick Start](#quick-start)
2. [Finding Players](#finding-players)
3. [Getting Player Stats](#getting-player-stats)
4. [Cost and Pricing](#cost-and-pricing)
5. [Games Analysis](#games-analysis)
6. [Current Week Fixtures](#current-week-fixtures)
7. [Remaining Games](#remaining-games)
8. [Sorting and Filtering](#sorting-and-filtering)
9. [Advanced Queries](#advanced-queries)
10. [Complete Examples](#complete-examples)

---

## Quick Start

### Basic Setup

```javascript
// Base URL for all requests
const BASE_URL = 'https://en.nbafantasy.nba.com/api';

// Fetch bootstrap data (do this once and cache for 5 minutes)
const bootstrap = await fetch(`${BASE_URL}/bootstrap-static/`)
  .then(r => r.json());

console.log(`Loaded ${bootstrap.elements.length} players`);
console.log(`Loaded ${bootstrap.teams.length} teams`);
console.log(`Loaded ${bootstrap.events.length} events`);
```

### Python Setup

```python
import requests

BASE_URL = "https://en.nbafantasy.nba.com/api"

# Fetch bootstrap data
response = requests.get(f"{BASE_URL}/bootstrap-static/")
bootstrap = response.json()

print(f"Loaded {len(bootstrap['elements'])} players")
print(f"Loaded {len(bootstrap['teams'])} teams")
print(f"Loaded {len(bootstrap['events'])} events")
```

---

## Finding Players

### Method 1: By Last Name (Most Common)

This is how the NBA Fantasy UI searches - by last name only.

**JavaScript:**
```javascript
function findPlayerByLastName(lastName) {
  return bootstrap.elements.find(player =>
    player.second_name.toLowerCase() === lastName.toLowerCase()
  );
}

// Examples
const holmgren = findPlayerByLastName('Holmgren');
// Returns: {id: 411, first_name: "Chet", second_name: "Holmgren", ...}

const curry = findPlayerByLastName('Curry');
const james = findPlayerByLastName('James');
```

**Python:**
```python
def find_player_by_last_name(last_name):
    return next(
        (p for p in bootstrap['elements']
         if p['second_name'].lower() == last_name.lower()),
        None
    )

# Examples
holmgren = find_player_by_last_name('Holmgren')
curry = find_player_by_last_name('Curry')
```

### Method 2: By Full Name or Partial Match

**JavaScript:**
```javascript
function searchPlayers(searchTerm) {
  const term = searchTerm.toLowerCase();
  return bootstrap.elements.filter(p =>
    p.first_name.toLowerCase().includes(term) ||
    p.second_name.toLowerCase().includes(term) ||
    p.web_name.toLowerCase().includes(term)
  );
}

// Example
const alexanders = searchPlayers('alexander');
// Returns: All players with "Alexander" in name
```

**Python:**
```python
def search_players(search_term):
    term = search_term.lower()
    return [
        p for p in bootstrap['elements']
        if term in p['first_name'].lower()
        or term in p['second_name'].lower()
        or term in p['web_name'].lower()
    ]

# Example
alexanders = search_players('alexander')
```

### Method 3: By Player ID

**JavaScript:**
```javascript
function getPlayerById(playerId) {
  return bootstrap.elements.find(p => p.id === playerId);
}

const holmgren = getPlayerById(411);
```

**Python:**
```python
def get_player_by_id(player_id):
    return next((p for p in bootstrap['elements'] if p['id'] == player_id), None)

holmgren = get_player_by_id(411)
```

### Method 4: By Team

**JavaScript:**
```javascript
function getTeamPlayers(teamShortName) {
  // Find team
  const team = bootstrap.teams.find(t =>
    t.short_name.toLowerCase() === teamShortName.toLowerCase()
  );

  if (!team) return [];

  // Find all players on that team
  return bootstrap.elements.filter(p => p.team === team.id);
}

// Example
const okcPlayers = getTeamPlayers('OKC');
okcPlayers.forEach(p => {
  console.log(`${p.web_name} - $${p.now_cost/10}M`);
});
```

**Python:**
```python
def get_team_players(team_short_name):
    # Find team
    team = next(
        (t for t in bootstrap['teams']
         if t['short_name'].lower() == team_short_name.lower()),
        None
    )

    if not team:
        return []

    # Find all players on that team
    return [p for p in bootstrap['elements'] if p['team'] == team['id']]

# Example
okc_players = get_team_players('OKC')
for p in okc_players:
    print(f"{p['web_name']} - ${p['now_cost']/10}M")
```

---

## Getting Player Stats

### Basic Stats from Bootstrap

**JavaScript:**
```javascript
function getPlayerStats(player) {
  const team = bootstrap.teams.find(t => t.id === player.team);
  const position = player.element_type === 1 ? 'Back Court' : 'Front Court';

  return {
    id: player.id,
    name: `${player.first_name} ${player.second_name}`,
    team: team.short_name,
    position: position,
    price: player.now_cost / 10,
    totalPoints: player.total_points,
    pointsPerGame: parseFloat(player.points_per_game),
    form: parseFloat(player.form),
    ownership: parseFloat(player.selected_by_percent),
    minutes: player.minutes,
    assists: player.assists,
    starts: player.starts
  };
}

const holmgren = findPlayerByLastName('Holmgren');
const stats = getPlayerStats(holmgren);
console.log(stats);
```

**Python:**
```python
def get_player_stats(player):
    team = next(t for t in bootstrap['teams'] if t['id'] == player['team'])
    position = 'Back Court' if player['element_type'] == 1 else 'Front Court'

    return {
        'id': player['id'],
        'name': f"{player['first_name']} {player['second_name']}",
        'team': team['short_name'],
        'position': position,
        'price': player['now_cost'] / 10,
        'totalPoints': player['total_points'],
        'pointsPerGame': float(player['points_per_game']),
        'form': float(player['form']),
        'ownership': float(player['selected_by_percent']),
        'minutes': player['minutes'],
        'assists': player['assists'],
        'starts': player['starts']
    }

holmgren = find_player_by_last_name('Holmgren')
stats = get_player_stats(holmgren)
print(stats)
```

### Detailed Stats from Element Summary

**JavaScript:**
```javascript
async function getDetailedPlayerStats(playerId) {
  // Get summary data
  const summary = await fetch(`${BASE_URL}/element-summary/${playerId}/`)
    .then(r => r.json());

  // Get player from bootstrap
  const player = bootstrap.elements.find(p => p.id === playerId);

  // Calculate games played vs missed
  const gamesPlayed = summary.history.filter(h => h.minutes > 0);
  const gamesMissed = summary.history.filter(h => h.minutes === 0);

  // Calculate averages when playing
  const totalPoints = gamesPlayed.reduce((sum, h) => sum + h.total_points, 0);
  const avgPoints = gamesPlayed.length > 0 ? totalPoints / gamesPlayed.length : 0;

  const totalMinutes = gamesPlayed.reduce((sum, h) => sum + h.minutes, 0);
  const avgMinutes = gamesPlayed.length > 0 ? totalMinutes / gamesPlayed.length : 0;

  return {
    ...getPlayerStats(player),
    gamesPlayed: gamesPlayed.length,
    gamesMissed: gamesMissed.length,
    availability: (gamesPlayed.length / summary.history.length * 100).toFixed(1),
    avgPointsWhenPlaying: avgPoints.toFixed(2),
    avgMinutesWhenPlaying: avgMinutes.toFixed(1),
    upcomingGames: summary.fixtures.length,
    history: summary.history,
    fixtures: summary.fixtures
  };
}

// Example
const holmgrenDetailed = await getDetailedPlayerStats(411);
console.log(holmgrenDetailed);
```

**Python:**
```python
async def get_detailed_player_stats(player_id):
    # Get summary data
    response = requests.get(f"{BASE_URL}/element-summary/{player_id}/")
    summary = response.json()

    # Get player from bootstrap
    player = next(p for p in bootstrap['elements'] if p['id'] == player_id)

    # Calculate games played vs missed
    games_played = [h for h in summary['history'] if h['minutes'] > 0]
    games_missed = [h for h in summary['history'] if h['minutes'] == 0]

    # Calculate averages when playing
    total_points = sum(h['total_points'] for h in games_played)
    avg_points = total_points / len(games_played) if games_played else 0

    total_minutes = sum(h['minutes'] for h in games_played)
    avg_minutes = total_minutes / len(games_played) if games_played else 0

    return {
        **get_player_stats(player),
        'gamesPlayed': len(games_played),
        'gamesMissed': len(games_missed),
        'availability': round(len(games_played) / len(summary['history']) * 100, 1),
        'avgPointsWhenPlaying': round(avg_points, 2),
        'avgMinutesWhenPlaying': round(avg_minutes, 1),
        'upcomingGames': len(summary['fixtures']),
        'history': summary['history'],
        'fixtures': summary['fixtures']
    }

# Example
holmgren_detailed = get_detailed_player_stats(411)
print(holmgren_detailed)
```

---

## Cost and Pricing

### Getting Player Cost

**Important:** API stores prices in tenths. Divide by 10 for display.

**JavaScript:**
```javascript
function getPlayerPrice(player) {
  const priceInAPI = player.now_cost;  // e.g., 135
  const priceInMillions = priceInAPI / 10;  // e.g., 13.5

  return {
    apiValue: priceInAPI,
    display: `$${priceInMillions}M`,
    millions: priceInMillions
  };
}

const holmgren = findPlayerByLastName('Holmgren');
const price = getPlayerPrice(holmgren);
console.log(price.display);  // "$13.5M"
```

### Calculating Value Metrics

**JavaScript:**
```javascript
function calculateValue(player) {
  const price = player.now_cost / 10;  // Convert to millions
  const points = player.total_points;

  // Points per million spent
  const pointsPerMillion = points / price;

  // Points per game
  const ppg = parseFloat(player.points_per_game);

  // Value score (points per million)
  return {
    price: price,
    totalPoints: points,
    pointsPerMillion: pointsPerMillion.toFixed(2),
    pointsPerGame: ppg.toFixed(2),
    valueRating: pointsPerMillion > 15 ? 'Excellent' :
                 pointsPerMillion > 10 ? 'Good' :
                 pointsPerMillion > 5 ? 'Average' : 'Poor'
  };
}

const holmgren = findPlayerByLastName('Holmgren');
const value = calculateValue(holmgren);
console.log(value);
// {price: 13.5, pointsPerMillion: "17.26", valueRating: "Excellent"}
```

**Python:**
```python
def calculate_value(player):
    price = player['now_cost'] / 10
    points = player['total_points']

    # Points per million spent
    points_per_million = points / price if price > 0 else 0

    # Points per game
    ppg = float(player['points_per_game'])

    # Value rating
    if points_per_million > 15:
        rating = 'Excellent'
    elif points_per_million > 10:
        rating = 'Good'
    elif points_per_million > 5:
        rating = 'Average'
    else:
        rating = 'Poor'

    return {
        'price': price,
        'totalPoints': points,
        'pointsPerMillion': round(points_per_million, 2),
        'pointsPerGame': round(ppg, 2),
        'valueRating': rating
    }

holmgren = find_player_by_last_name('Holmgren')
value = calculate_value(holmgren)
print(value)
```

---

## Games Analysis

### Games Played vs Games Missed

**JavaScript:**
```javascript
async function analyzeGames(playerId) {
  const summary = await fetch(`${BASE_URL}/element-summary/${playerId}/`)
    .then(r => r.json());

  // Separate games by minutes played
  const gamesPlayed = summary.history.filter(h => h.minutes > 0);
  const gamesMissed = summary.history.filter(h => h.minutes === 0);

  // Get details of missed games
  const missedGamesDetails = gamesMissed.map(game => {
    const opponent = bootstrap.teams.find(t => t.id === game.opponent_team);
    return {
      event: game.round,
      date: game.kickoff_time,
      opponent: opponent.short_name,
      wasHome: game.was_home,
      score: `${game.team_h_score}-${game.team_a_score}`
    };
  });

  return {
    totalGames: summary.history.length,
    gamesPlayed: gamesPlayed.length,
    gamesMissed: gamesMissed.length,
    availabilityPercent: (gamesPlayed.length / summary.history.length * 100).toFixed(1),
    missedGamesDetails: missedGamesDetails
  };
}

// Example
const holmgrenGames = await analyzeGames(411);
console.log(`Availability: ${holmgrenGames.availabilityPercent}%`);
console.log(`Missed ${holmgrenGames.gamesMissed} games:`);
holmgrenGames.missedGamesDetails.forEach(game => {
  console.log(`  Event ${game.event}: ${game.wasHome ? 'vs' : '@'} ${game.opponent}`);
});
```

**Python:**
```python
def analyze_games(player_id):
    response = requests.get(f"{BASE_URL}/element-summary/{player_id}/")
    summary = response.json()

    # Separate games by minutes played
    games_played = [h for h in summary['history'] if h['minutes'] > 0]
    games_missed = [h for h in summary['history'] if h['minutes'] == 0]

    # Get details of missed games
    missed_games_details = []
    for game in games_missed:
        opponent = next(t for t in bootstrap['teams'] if t['id'] == game['opponent_team'])
        missed_games_details.append({
            'event': game['round'],
            'date': game['kickoff_time'],
            'opponent': opponent['short_name'],
            'wasHome': game['was_home'],
            'score': f"{game['team_h_score']}-{game['team_a_score']}"
        })

    return {
        'totalGames': len(summary['history']),
        'gamesPlayed': len(games_played),
        'gamesMissed': len(games_missed),
        'availabilityPercent': round(len(games_played) / len(summary['history']) * 100, 1),
        'missedGamesDetails': missed_games_details
    }

# Example
holmgren_games = analyze_games(411)
print(f"Availability: {holmgren_games['availabilityPercent']}%")
print(f"Missed {holmgren_games['gamesMissed']} games:")
for game in holmgren_games['missedGamesDetails']:
    location = 'vs' if game['wasHome'] else '@'
    print(f"  Event {game['event']}: {location} {game['opponent']}")
```

### Game-by-Game Performance

**JavaScript:**
```javascript
async function getGameByGameStats(playerId) {
  const summary = await fetch(`${BASE_URL}/element-summary/${playerId}/`)
    .then(r => r.json());

  return summary.history.map(game => {
    const opponent = bootstrap.teams.find(t => t.id === game.opponent_team);

    return {
      event: game.round,
      date: new Date(game.kickoff_time).toLocaleDateString(),
      opponent: opponent.short_name,
      location: game.was_home ? 'Home' : 'Away',
      minutes: game.minutes,
      fantasyPoints: game.total_points,
      points: game.goals_scored,
      rebounds: game.assists,  // Note: API uses 'assists' field
      played: game.minutes > 0 ? 'Yes' : 'DNP'
    };
  });
}

// Example
const games = await getGameByGameStats(411);
console.table(games);
```

---

## Current Week Fixtures

### Getting Current Week Status

**JavaScript:**
```javascript
async function getCurrentWeekFixtures(playerId) {
  // Step 1: Find current event
  const currentEvent = bootstrap.events.find(e => e.is_current);

  if (!currentEvent) {
    return { message: 'No current event' };
  }

  // Step 2: Get player's fixtures
  const summary = await fetch(`${BASE_URL}/element-summary/${playerId}/`)
    .then(r => r.json());

  // Step 3: Find fixtures for current event
  const currentWeekFixtures = summary.fixtures.filter(f =>
    f.event === currentEvent.id
  );

  // Step 4: Check if player played in current event (from history)
  const currentWeekHistory = summary.history.find(h =>
    h.round === currentEvent.id
  );

  return {
    eventName: currentEvent.name,
    eventId: currentEvent.id,
    deadline: currentEvent.deadline_time,
    finished: currentEvent.finished,
    fixtures: currentWeekFixtures.map(f => {
      const opponent = bootstrap.teams.find(t =>
        t.id === (f.is_home ? f.team_a : f.team_h)
      );
      return {
        opponent: opponent.short_name,
        location: f.is_home ? 'Home' : 'Away',
        kickoff: f.kickoff_time,
        difficulty: f.difficulty,
        finished: f.finished
      };
    }),
    performance: currentWeekHistory ? {
      minutes: currentWeekHistory.minutes,
      points: currentWeekHistory.total_points,
      played: currentWeekHistory.minutes > 0
    } : null
  };
}

// Example
const currentWeek = await getCurrentWeekFixtures(411);
console.log(`Current Week: ${currentWeek.eventName}`);
console.log(`Deadline: ${currentWeek.deadline}`);
console.log(`Fixtures:`, currentWeek.fixtures);
if (currentWeek.performance) {
  console.log(`Performance: ${currentWeek.performance.points} pts in ${currentWeek.performance.minutes} min`);
}
```

### Getting Current Week Performance (Live Stats)

**JavaScript:**
```javascript
async function getCurrentWeekPerformance(playerId) {
  // Find current event
  const currentEvent = bootstrap.events.find(e => e.is_current);

  if (!currentEvent) {
    return null;
  }

  // Get live stats for current event
  const liveStats = await fetch(`${BASE_URL}/event/${currentEvent.id}/live/`)
    .then(r => r.json());

  // Find player in live stats
  const playerStats = liveStats.elements.find(el => el.id === playerId);

  if (!playerStats) {
    return { message: 'Player not found in live stats' };
  }

  return {
    eventId: currentEvent.id,
    eventName: currentEvent.name,
    fantasyPoints: playerStats.stats.total_points,
    minutes: playerStats.stats.minutes,
    points: playerStats.stats.goals_scored,
    assists: playerStats.stats.assists,
    bonus: playerStats.stats.bonus,
    // Breakdown of how points were calculated
    pointsBreakdown: playerStats.explain
  };
}

// Example
const performance = await getCurrentWeekPerformance(411);
console.log(performance);
```

---

## Remaining Games

### Getting Remaining Fixtures

**JavaScript:**
```javascript
async function getRemainingGames(playerId, limit = null) {
  const summary = await fetch(`${BASE_URL}/element-summary/${playerId}/`)
    .then(r => r.json());

  const allFixtures = summary.fixtures;
  const fixturesToShow = limit ? allFixtures.slice(0, limit) : allFixtures;

  return {
    totalRemaining: allFixtures.length,
    fixtures: fixturesToShow.map(f => {
      const opponent = bootstrap.teams.find(t =>
        t.id === (f.is_home ? f.team_a : f.team_h)
      );

      const event = bootstrap.events.find(e => e.id === f.event);

      return {
        eventId: f.event,
        eventName: event?.name,
        date: new Date(f.kickoff_time).toLocaleDateString(),
        time: new Date(f.kickoff_time).toLocaleTimeString(),
        opponent: opponent.short_name,
        location: f.is_home ? 'Home' : 'Away',
        difficulty: f.difficulty,
        difficultyRating: ['', 'Very Easy', 'Easy', 'Medium', 'Hard', 'Very Hard'][f.difficulty]
      };
    })
  };
}

// Example: Get next 10 games
const next10 = await getRemainingGames(411, 10);
console.log(`Total remaining games: ${next10.totalRemaining}`);
console.log('Next 10 games:');
next10.fixtures.forEach((f, i) => {
  console.log(`${i+1}. ${f.location} vs ${f.opponent} - ${f.date} (Difficulty: ${f.difficultyRating})`);
});

// Example: Get ALL remaining games
const allRemaining = await getRemainingGames(411);
console.log(`Total games left: ${allRemaining.totalRemaining}`);
```

### Analyzing Fixture Difficulty

**JavaScript:**
```javascript
async function analyzeFixtureDifficulty(playerId, numGames = 10) {
  const remaining = await getRemainingGames(playerId, numGames);

  const difficulties = remaining.fixtures.map(f => f.difficulty);
  const avgDifficulty = difficulties.reduce((a, b) => a + b, 0) / difficulties.length;

  const difficultyBreakdown = {
    veryEasy: difficulties.filter(d => d === 1).length,
    easy: difficulties.filter(d => d === 2).length,
    medium: difficulties.filter(d => d === 3).length,
    hard: difficulties.filter(d => d === 4).length,
    veryHard: difficulties.filter(d => d === 5).length
  };

  const rating = avgDifficulty < 2.5 ? 'Favorable' :
                 avgDifficulty < 3.5 ? 'Neutral' : 'Difficult';

  return {
    numGames: numGames,
    avgDifficulty: avgDifficulty.toFixed(2),
    rating: rating,
    breakdown: difficultyBreakdown,
    fixtures: remaining.fixtures
  };
}

// Example
const fixtureAnalysis = await analyzeFixtureDifficulty(411, 10);
console.log(`Next ${fixtureAnalysis.numGames} games difficulty: ${fixtureAnalysis.rating}`);
console.log(`Average: ${fixtureAnalysis.avgDifficulty}/5`);
console.log('Breakdown:', fixtureAnalysis.breakdown);
```

---

## Sorting and Filtering

### Sort Players by Total Points

**JavaScript:**
```javascript
function getTopScorers(limit = 10) {
  return bootstrap.elements
    .sort((a, b) => b.total_points - a.total_points)
    .slice(0, limit)
    .map((p, i) => ({
      rank: i + 1,
      name: p.web_name,
      team: bootstrap.teams.find(t => t.id === p.team).short_name,
      points: p.total_points,
      price: p.now_cost / 10
    }));
}

const top10 = getTopScorers(10);
console.table(top10);
```

### Sort Players by Value (Points per Million)

**JavaScript:**
```javascript
function getTopValuePlayers(limit = 20) {
  return bootstrap.elements
    .filter(p => p.now_cost > 0 && p.total_points > 0)
    .map(p => ({
      ...p,
      value: p.total_points / (p.now_cost / 10)
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit)
    .map((p, i) => ({
      rank: i + 1,
      name: p.web_name,
      team: bootstrap.teams.find(t => t.id === p.team).short_name,
      price: p.now_cost / 10,
      points: p.total_points,
      value: p.value.toFixed(2)
    }));
}

const topValue = getTopValuePlayers(20);
console.table(topValue);
```

### Filter by Position

**JavaScript:**
```javascript
function getPlayersByPosition(positionType, limit = 10) {
  // positionType: 1 = Back Court, 2 = Front Court
  return bootstrap.elements
    .filter(p => p.element_type === positionType)
    .sort((a, b) => b.total_points - a.total_points)
    .slice(0, limit)
    .map(p => ({
      name: p.web_name,
      points: p.total_points,
      price: p.now_cost / 10
    }));
}

// Top 10 Back Court players
const topGuards = getPlayersByPosition(1, 10);
console.log('Top Guards:');
console.table(topGuards);

// Top 10 Front Court players
const topForwards = getPlayersByPosition(2, 10);
console.log('Top Forwards:');
console.table(topForwards);
```

### Filter by Price Range

**JavaScript:**
```javascript
function getPlayersByPriceRange(minPrice, maxPrice) {
  return bootstrap.elements
    .filter(p => {
      const price = p.now_cost / 10;
      return price >= minPrice && price <= maxPrice;
    })
    .sort((a, b) => b.total_points - a.total_points)
    .map(p => ({
      name: p.web_name,
      price: p.now_cost / 10,
      points: p.total_points,
      value: (p.total_points / (p.now_cost / 10)).toFixed(2)
    }));
}

// Budget players ($10-15M)
const budgetPlayers = getPlayersByPriceRange(10, 15);
console.log('Budget Players ($10-15M):');
console.table(budgetPlayers.slice(0, 10));
```

### Filter by Availability

**JavaScript:**
```javascript
async function getReliablePlayers(minGames = 5, minAvailability = 90) {
  const reliablePlayers = [];

  for (const player of bootstrap.elements.slice(0, 50)) {  // Check top 50 for speed
    const summary = await fetch(`${BASE_URL}/element-summary/${player.id}/`)
      .then(r => r.json());

    const totalGames = summary.history.length;
    if (totalGames < minGames) continue;

    const gamesPlayed = summary.history.filter(h => h.minutes > 0).length;
    const availability = (gamesPlayed / totalGames) * 100;

    if (availability >= minAvailability) {
      reliablePlayers.push({
        name: player.web_name,
        availability: availability.toFixed(1),
        gamesPlayed: gamesPlayed,
        totalGames: totalGames,
        points: player.total_points,
        price: player.now_cost / 10
      });
    }
  }

  return reliablePlayers.sort((a, b) => b.points - a.points);
}

// Get players with 90%+ availability
const reliable = await getReliablePlayers(5, 90);
console.log('Most Reliable Players (90%+ availability):');
console.table(reliable);
```

---

## Advanced Queries

### Multi-Criteria Sorting

**JavaScript:**
```javascript
function findBestPlayers(criteria) {
  const {
    minPrice = 0,
    maxPrice = 100,
    minPoints = 0,
    minValue = 0,
    position = null,  // 1 or 2
    team = null,      // team ID
    maxOwnership = 100,
    limit = 10
  } = criteria;

  return bootstrap.elements
    .filter(p => {
      const price = p.now_cost / 10;
      const value = p.total_points / price;
      const ownership = parseFloat(p.selected_by_percent);

      return price >= minPrice &&
             price <= maxPrice &&
             p.total_points >= minPoints &&
             value >= minValue &&
             ownership <= maxOwnership &&
             (position === null || p.element_type === position) &&
             (team === null || p.team === team);
    })
    .sort((a, b) => b.total_points - a.total_points)
    .slice(0, limit)
    .map(p => ({
      name: p.web_name,
      team: bootstrap.teams.find(t => t.id === p.team).short_name,
      price: p.now_cost / 10,
      points: p.total_points,
      value: (p.total_points / (p.now_cost / 10)).toFixed(2),
      ownership: parseFloat(p.selected_by_percent).toFixed(1)
    }));
}

// Example: Find differential picks
// (good players with low ownership)
const differentials = findBestPlayers({
  minPrice: 10,
  maxPrice: 20,
  minPoints: 100,
  minValue: 10,
  maxOwnership: 5,  // Less than 5% owned
  limit: 10
});

console.log('Differential Picks:');
console.table(differentials);
```

---

## Complete Examples

### Example 1: Complete Player Report

```javascript
async function generatePlayerReport(lastName) {
  // Find player
  const player = findPlayerByLastName(lastName);
  if (!player) {
    console.log('Player not found');
    return;
  }

  // Get detailed data
  const summary = await fetch(`${BASE_URL}/element-summary/${player.id}/`)
    .then(r => r.json());

  const team = bootstrap.teams.find(t => t.id === player.team);
  const currentEvent = bootstrap.events.find(e => e.is_current);

  // Calculate stats
  const gamesPlayed = summary.history.filter(h => h.minutes > 0);
  const gamesMissed = summary.history.filter(h => h.minutes === 0);

  const totalPoints = gamesPlayed.reduce((sum, h) => sum + h.total_points, 0);
  const avgPoints = gamesPlayed.length > 0 ? totalPoints / gamesPlayed.length : 0;

  // Generate report
  console.log('='.repeat(60));
  console.log(`PLAYER REPORT: ${player.first_name} ${player.second_name}`);
  console.log('='.repeat(60));

  console.log('\nBASIC INFO:');
  console.log(`  ID: ${player.id}`);
  console.log(`  Team: ${team.name} (${team.short_name})`);
  console.log(`  Position: ${player.element_type === 1 ? 'Back Court' : 'Front Court'}`);
  console.log(`  Price: $${player.now_cost / 10}M`);

  console.log('\nPERFORMANCE:');
  console.log(`  Total Points: ${player.total_points}`);
  console.log(`  Season PPG: ${parseFloat(player.points_per_game).toFixed(2)}`);
  console.log(`  PPG (when playing): ${avgPoints.toFixed(2)}`);
  console.log(`  Value: ${(player.total_points / (player.now_cost / 10)).toFixed(2)} pts/$M`);

  console.log('\nAVAILABILITY:');
  console.log(`  Games Played: ${gamesPlayed.length}`);
  console.log(`  Games Missed: ${gamesMissed.length}`);
  console.log(`  Availability: ${(gamesPlayed.length / summary.history.length * 100).toFixed(1)}%`);

  console.log('\nUPCOMING:');
  console.log(`  Remaining Games: ${summary.fixtures.length}`);
  console.log(`  Next 5 fixtures:`);
  summary.fixtures.slice(0, 5).forEach(f => {
    const opp = bootstrap.teams.find(t => t.id === (f.is_home ? f.team_a : f.team_h));
    console.log(`    ${f.is_home ? 'vs' : '@'} ${opp.short_name} (${f.difficulty}/5)`);
  });

  console.log('\nOWNERSHIP:');
  console.log(`  Selected by: ${player.selected_by_percent}% of teams`);

  console.log('='.repeat(60));
}

// Usage
await generatePlayerReport('Holmgren');
```

### Example 2: Compare Multiple Players

```javascript
async function comparePlayers(lastNames) {
  const comparisons = [];

  for (const lastName of lastNames) {
    const player = findPlayerByLastName(lastName);
    if (!player) continue;

    const summary = await fetch(`${BASE_URL}/element-summary/${player.id}/`)
      .then(r => r.json());

    const gamesPlayed = summary.history.filter(h => h.minutes > 0);
    const gamesMissed = summary.history.filter(h => h.minutes === 0);

    comparisons.push({
      name: player.web_name,
      price: player.now_cost / 10,
      points: player.total_points,
      ppg: parseFloat(player.points_per_game),
      gamesPlayed: gamesPlayed.length,
      gamesMissed: gamesMissed.length,
      availability: ((gamesPlayed.length / summary.history.length) * 100).toFixed(1),
      value: (player.total_points / (player.now_cost / 10)).toFixed(2),
      ownership: parseFloat(player.selected_by_percent)
    });
  }

  console.table(comparisons);
  return comparisons;
}

// Usage
await comparePlayers(['Holmgren', 'Jokić', 'Embiid']);
```

---

*Complete guide for NBA Fantasy data retrieval and analysis*
*Last updated: 2025-11-08*
