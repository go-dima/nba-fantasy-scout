import type { PlayerGameHistory } from "./types/calculations.types";
import { calculatePlayerStats } from "./utils/calculations";

// Mock data for testing
const mockHistory: PlayerGameHistory[] = [
  {
    element: 1,
    fixture: 1,
    opponent_team: 5,
    total_points: 45,
    was_home: true,
    kickoff_time: "2025-10-22T00:00:00Z",
    team_h_score: 110,
    team_a_score: 105,
    round: 1,
    minutes: 35,
    goals_scored: 0,
    assists: 0,
    clean_sheets: 0,
    goals_conceded: 0,
    own_goals: 0,
    penalties_saved: 0,
    penalties_missed: 0,
    yellow_cards: 0,
    red_cards: 0,
    saves: 0,
    bonus: 2,
    bps: 50,
    influence: "50.0",
    creativity: "30.0",
    threat: "40.0",
    ict_index: "12.0",
    value: 146,
    transfers_balance: 0,
    selected: 50000,
    transfers_in: 0,
    transfers_out: 0,
  },
  {
    element: 1,
    fixture: 2,
    opponent_team: 10,
    total_points: 62,
    was_home: false,
    kickoff_time: "2025-10-24T00:00:00Z",
    team_h_score: 98,
    team_a_score: 115,
    round: 2,
    minutes: 38,
    goals_scored: 0,
    assists: 0,
    clean_sheets: 0,
    goals_conceded: 0,
    own_goals: 0,
    penalties_saved: 0,
    penalties_missed: 0,
    yellow_cards: 0,
    red_cards: 0,
    saves: 0,
    bonus: 3,
    bps: 65,
    influence: "65.0",
    creativity: "25.0",
    threat: "50.0",
    ict_index: "14.0",
    value: 146,
    transfers_balance: 0,
    selected: 51000,
    transfers_in: 1000,
    transfers_out: 0,
  },
  {
    element: 1,
    fixture: 3,
    opponent_team: 15,
    total_points: 0,
    was_home: true,
    kickoff_time: "2025-10-26T00:00:00Z",
    team_h_score: 102,
    team_a_score: 108,
    round: 3,
    minutes: 0, // Missed game
    goals_scored: 0,
    assists: 0,
    clean_sheets: 0,
    goals_conceded: 0,
    own_goals: 0,
    penalties_saved: 0,
    penalties_missed: 0,
    yellow_cards: 0,
    red_cards: 0,
    saves: 0,
    bonus: 0,
    bps: 0,
    influence: "0.0",
    creativity: "0.0",
    threat: "0.0",
    ict_index: "0.0",
    value: 146,
    transfers_balance: 0,
    selected: 49000,
    transfers_in: 0,
    transfers_out: 2000,
  },
];

// Run test
export function testCalculations() {
  const stats = calculatePlayerStats(mockHistory, 146);

  console.log("Player Stats Test:", stats);
  console.log("\nExpected values:");
  console.log("- gamesPlayed: 2");
  console.log("- gamesMissed: 1");
  console.log("- totalPoints: 107");
  console.log("- pointsPerGame: 53.5");
  console.log("- trueValue: 7.33");
  console.log("- currentPrice: 14.6");
  console.log("- consistency: ~8.5");
  console.log("- form: 53.5");

  // Validate results
  const isValid =
    stats.gamesPlayed === 2 &&
    stats.gamesMissed === 1 &&
    stats.totalPoints === 107 &&
    stats.pointsPerGame === 53.5 &&
    stats.currentPrice === 14.6;

  console.log("\nValidation:", isValid ? "✅ PASS" : "❌ FAIL");

  return stats;
}
