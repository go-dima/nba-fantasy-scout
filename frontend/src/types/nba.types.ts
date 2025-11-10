/**
 * User profile from /api/me/
 */
export interface UserProfile {
  player: number | null;
  watched: number[];
}

/**
 * Authentication response from /api/me/
 */
export interface AuthResponse {
  player: {
    entry: number;
    first_name: string;
    last_name: string;
  };
}

/**
 * Player summary response from /api/element-summary/{id}/
 */
export interface PlayerSummaryResponse {
  history: PlayerGameHistory[];
  fixtures: PlayerFixture[];
}

export interface PlayerGameHistory {
  element: number;
  fixture: number;
  opponent_team: number;
  total_points: number;
  was_home: boolean;
  kickoff_time: string;
  team_h_score: number;
  team_a_score: number;
  round: number;
  minutes: number;
  goals_scored: number;
  assists: number;
  clean_sheets: number;
  goals_conceded: number;
  own_goals: number;
  penalties_saved: number;
  penalties_missed: number;
  yellow_cards: number;
  red_cards: number;
  saves: number;
  bonus: number;
  bps: number;
  influence: string;
  creativity: string;
  threat: string;
  ict_index: string;
  value: number;
  transfers_balance: number;
  selected: number;
  transfers_in: number;
  transfers_out: number;
}

export interface PlayerFixture {
  id: number;
  code: number;
  team_h: number;
  team_a: number;
  event: number;
  finished: boolean;
  minutes: number;
  provisional_start_time: boolean;
  kickoff_time: string;
  event_name?: string; // Optional - contains "Gameweek X - Day Y" format
  is_home: boolean;
  difficulty: number;
}

/**
 * Fixtures response from /api/fixtures/
 */
export interface FixturesResponse {
  id: number;
  code: number;
  event: number;
  finished: boolean;
  kickoff_time: string;
  event_name: string;
  team_a: number;
  team_a_score: number | null;
  team_h: number;
  team_h_score: number | null;
}

/**
 * Roster data from /api/my-team/{team_id}/
 */
export interface RosterData {
  picks: RosterPick[];
  picks_last_updated: string;
  chips: Chip[];
  transfers: TransferInfo;
}

export interface RosterPick {
  element: number;
  position: number;
  multiplier: number;
  is_captain: boolean;
  is_vice_captain: boolean;
  element_type: number;
  selling_price: number;
  purchase_price: number;
}

export interface Chip {
  id: number;
  status_for_entry: string;
  played_by_entry: number[];
  name: string;
}

export interface TransferInfo {
  cost: number;
  status: string;
  limit: number;
  made: number;
  bank: number;
  value: number;
}

/**
 * Bootstrap static data
 */
export interface BootstrapData {
  elements: Player[];
  teams: Team[];
  events: GameEvent[];
}

export interface Player {
  id: number;
  first_name: string;
  second_name: string;
  web_name: string;
  team: number;
  element_type: number;
  now_cost: number;
  total_points: number;
  points_per_game: number;
  form: string;
}

export interface Team {
  id: number;
  name: string;
  short_name: string;
  code: number;
}

export interface GameEvent {
  id: number;
  name: string;
  deadline_time: string;
  finished: boolean;
  is_current: boolean;
}
