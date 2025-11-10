import type {
  PlayerGameHistory,
  PlayerStats,
} from "../types/calculations.types";

/**
 * Calculate games played (games where player had minutes > 0)
 */
export function calculateGamesPlayed(history: PlayerGameHistory[]): number {
  return history.filter((game) => game.minutes > 0).length;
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
  const gamesPlayed = history.filter((game) => game.minutes > 0);

  if (gamesPlayed.length === 0) {
    return 0;
  }

  const points = gamesPlayed.map((game) => game.total_points);
  const mean = points.reduce((sum, p) => sum + p, 0) / points.length;

  const squaredDiffs = points.map((p) => Math.pow(p - mean, 2));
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
  const gamesPlayed = history.filter((game) => game.minutes > 0);

  if (gamesPlayed.length === 0) {
    return 0;
  }

  // Get last N games
  const recentGames = gamesPlayed.slice(-numberOfGames);
  const totalPoints = recentGames.reduce(
    (sum, game) => sum + game.total_points,
    0
  );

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
