import type { PlayerGameHistory } from "./nba.types";

/**
 * Calculated player statistics
 */
export interface PlayerStats {
  gamesPlayed: number;
  gamesMissed: number;
  totalPoints: number;
  pointsPerGame: number;
  trueValue: number; // Points per million
  currentPrice: number; // In millions
  consistency: number; // Standard deviation of points
  form: number; // Last 3-5 games average
}

/**
 * Player with calculated stats
 */
export interface EnrichedPlayer {
  id: number;
  firstName: string;
  lastName: string;
  webName: string;
  teamId: number;
  teamName: string;
  position: string;
  stats: PlayerStats;
  history: PlayerGameHistory[];
}

// Re-export for convenience
export type { PlayerGameHistory };
