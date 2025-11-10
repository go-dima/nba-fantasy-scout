import axios, { type AxiosInstance } from "axios";
import { NBA_CONFIG } from "../config/nba.config";
import type {
  RosterData,
  BootstrapData,
  AuthResponse,
  PlayerSummaryResponse,
  FixturesResponse,
} from "../types/nba.types";

/**
 * NBA Fantasy API Client
 * Routes requests through local backend proxy
 */
export class NBAApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: NBA_CONFIG.BASE_URL,
      timeout: 15000,
    });
  }

  /**
   * Verify authentication by checking /api/me/
   * Returns team ID if authenticated, null otherwise
   */
  async verifyAuth(): Promise<number | null> {
    try {
      const response = await this.client.get<AuthResponse>(NBA_CONFIG.API.ME);
      console.log("Auth response:", response.data);

      // Handle nested structure: response.data.player.entry
      if (response.data?.player?.entry) {
        return response.data.player.entry;
      }

      return null;
    } catch (error) {
      console.error("Auth verification failed:", error);
      return null;
    }
  }

  /**
   * Get user roster
   */
  async getRoster(teamId: number): Promise<RosterData> {
    try {
      const response = await this.client.get<RosterData>(
        `${NBA_CONFIG.API.MY_TEAM}/${teamId}/`
      );
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get roster: ${(error as Error).message}`);
    }
  }

  /**
   * Get bootstrap data (all players, teams, events)
   */
  async getBootstrapData(): Promise<BootstrapData> {
    try {
      const response = await this.client.get<BootstrapData>(
        NBA_CONFIG.API.BOOTSTRAP
      );
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to get bootstrap data: ${(error as Error).message}`
      );
    }
  }

  /**
   * Get player game history and fixtures
   */
  async getPlayerSummary(playerId: number): Promise<PlayerSummaryResponse> {
    try {
      const response = await this.client.get<PlayerSummaryResponse>(
        `${NBA_CONFIG.API.ELEMENT_SUMMARY}/${playerId}/`
      );
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to get player summary: ${(error as Error).message}`
      );
    }
  }

  /**
   * Get fixtures
   */
  async getFixtures(): Promise<FixturesResponse[]> {
    try {
      const response = await this.client.get<FixturesResponse[]>(NBA_CONFIG.API.FIXTURES);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get fixtures: ${(error as Error).message}`);
    }
  }
}
