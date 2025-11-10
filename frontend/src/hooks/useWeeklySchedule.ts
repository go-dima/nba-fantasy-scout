import { useState, useEffect } from "react";
import { NBAApiService } from "../services/nba-api.service";
import type {
  PlayerSchedule,
  GameInfo,
} from "../components/WeeklyScheduleTable";

interface WeeklyScheduleState {
  schedule: PlayerSchedule[];
  weekDays: string[]; // Array of event IDs (as strings)
  currentGameWeek: number | null; // Game week number (e.g., 4)
  selectedGameWeek: number | null; // User-selected game week (null = auto)
  gameWeekEvents: Array<{ id: number; name: string; deadline_time: string }>;
  availableWeeks: number[]; // All available game weeks
  canGoPrevious: boolean;
  canGoNext: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook to fetch and process weekly game schedule for roster players
 * Supports manual game week selection with prev/next navigation
 */
export const useWeeklySchedule = (teamId: number | null) => {
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
  const [state, setState] = useState<WeeklyScheduleState>({
    schedule: [],
    weekDays: [],
    currentGameWeek: null,
    selectedGameWeek: null,
    gameWeekEvents: [],
    availableWeeks: [],
    canGoPrevious: false,
    canGoNext: false,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    if (!teamId) {
      setState({
        schedule: [],
        weekDays: [],
        currentGameWeek: null,
        selectedGameWeek: null,
        gameWeekEvents: [],
        availableWeeks: [],
        canGoPrevious: false,
        canGoNext: false,
        isLoading: false,
        error: "No team ID provided",
      });
      return;
    }

    const fetchSchedule = async () => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const apiClient = new NBAApiService();

        console.log("📊 Fetching roster and bootstrap data...");

        // Fetch roster and bootstrap data in parallel
        const [rosterData, bootstrapData] = await Promise.all([
          apiClient.getRoster(teamId),
          apiClient.getBootstrapData(),
        ]);

        console.log("📅 Fetching player fixtures...");

        // Create lookup maps
        const playerMap = new Map(
          bootstrapData.elements.map((p) => [p.id, p])
        );
        const teamMap = new Map(bootstrapData.teams.map((t) => [t.id, t]));

        // Get list of all available game weeks
        const allGameWeeks = new Set<number>();
        bootstrapData.events.forEach((e) => {
          const match = e.name.match(/Gameweek (\d+)/);
          if (match) {
            allGameWeeks.add(parseInt(match[1], 10));
          }
        });
        const availableWeeks = Array.from(allGameWeeks).sort((a, b) => a - b);

        // Determine which game week to show
        let targetGameWeek: number;

        if (selectedWeek !== null) {
          // User has manually selected a week
          targetGameWeek = selectedWeek;
          console.log(`📅 Showing user-selected Gameweek ${targetGameWeek}`);
        } else {
          // Auto-detect: Find the next unfinished event (next game to play)
          const now = new Date();
          const nextUnfinishedEvent = bootstrapData.events.find(
            (e) => !e.finished && new Date(e.deadline_time) > now
          );

          if (!nextUnfinishedEvent) {
            throw new Error("No upcoming games found");
          }

          console.log(`🎮 Next game: ${nextUnfinishedEvent.name}`);

          // Extract game week number from the next unfinished event
          const gameWeekMatch = nextUnfinishedEvent.name.match(/Gameweek (\d+)/);
          if (!gameWeekMatch) {
            throw new Error("Could not parse game week number");
          }
          targetGameWeek = parseInt(gameWeekMatch[1], 10);
          console.log(`📅 Auto-selected Gameweek ${targetGameWeek}`);
        }

        // Determine navigation availability
        const currentIndex = availableWeeks.indexOf(targetGameWeek);
        const canGoPrevious = currentIndex > 0;
        const canGoNext = currentIndex < availableWeeks.length - 1;

        // Find all 7 sub-week events for the target game week
        const gameWeekEvents = bootstrapData.events.filter((e) => {
          const match = e.name.match(/Gameweek (\d+) - Day (\d+)/);
          return match && parseInt(match[1], 10) === targetGameWeek;
        });

        // Sort by day number
        gameWeekEvents.sort((a, b) => {
          const dayA = parseInt(a.name.match(/Day (\d+)/)?.[1] || "0", 10);
          const dayB = parseInt(b.name.match(/Day (\d+)/)?.[1] || "0", 10);
          return dayA - dayB;
        });

        console.log(`📅 Found ${gameWeekEvents.length} sub-weeks for Gameweek ${targetGameWeek}`);

        // Create weekDays array using event IDs
        const weekDays = gameWeekEvents.map((e) => e.id.toString());

        // Fetch fixtures for all roster players
        const fixturePromises = rosterData.picks.map(async (pick) => {
          try {
            const summary = await apiClient.getPlayerSummary(pick.element);
            const player = playerMap.get(pick.element);
            const team = teamMap.get(player?.team || 0);

            if (!player || !team) {
              return null;
            }

            // Filter fixtures to current game week (all 7 sub-weeks)
            const gameWeekEventIds = gameWeekEvents.map((e) => e.id);
            const gameWeekFixtures = summary.fixtures.filter((fixture) => {
              return gameWeekEventIds.includes(fixture.event);
            });

            // Also get history for this game week (for finished games)
            const gameWeekHistory = summary.history.filter((h) => {
              return gameWeekEventIds.includes(h.round);
            });

            // Create a map of fixture ID to history data (for points)
            const historyMap = new Map(
              summary.history.map((h) => [h.fixture, h])
            );

            // Initialize gamesByDay with all sub-week event IDs
            const gamesByDay: Record<string, GameInfo | null> = {};
            weekDays.forEach((eventId) => {
              gamesByDay[eventId] = null;
            });

            // Map upcoming fixtures to sub-week events by event ID
            gameWeekFixtures.forEach((fixture) => {
              const eventKey = fixture.event.toString();

              if (Object.prototype.hasOwnProperty.call(gamesByDay, eventKey)) {
                const opponentTeamId = fixture.is_home
                  ? fixture.team_a
                  : fixture.team_h;
                const opponentTeam = teamMap.get(opponentTeamId);

                if (opponentTeam) {
                  // Check if we have history data for this fixture
                  const historyEntry = historyMap.get(fixture.id);

                  gamesByDay[eventKey] = {
                    opponent: opponentTeam,
                    isHome: fixture.is_home,
                    kickoffTime: fixture.kickoff_time,
                    finished: fixture.finished,
                    points: historyEntry?.total_points !== undefined ? historyEntry.total_points / 10 : undefined,
                  };
                }
              }
            });

            // Map finished games from history
            gameWeekHistory.forEach((historyEntry) => {
              const eventKey = historyEntry.round.toString();

              if (Object.prototype.hasOwnProperty.call(gamesByDay, eventKey)) {
                // Only add if not already added from fixtures
                if (!gamesByDay[eventKey]) {
                  const opponentTeam = teamMap.get(historyEntry.opponent_team);

                  if (opponentTeam) {
                    gamesByDay[eventKey] = {
                      opponent: opponentTeam,
                      isHome: historyEntry.was_home,
                      kickoffTime: historyEntry.kickoff_time,
                      finished: true,
                      points: historyEntry.total_points / 10,
                    };
                  }
                }
              }
            });

            return {
              playerId: player.id,
              playerName: player.web_name,
              teamName: team.short_name,
              position: player.element_type === 2 ? "F" : "G",
              elementType: player.element_type,
              gamesByDay,
            };
          } catch (error) {
            console.error(
              `Failed to fetch fixtures for player ${pick.element}:`,
              error
            );
            return null;
          }
        });

        const schedules = await Promise.all(fixturePromises);
        const validSchedules = schedules.filter(
          (s): s is PlayerSchedule => s !== null
        );

        console.log("✅ Weekly schedule loaded");

        setState({
          schedule: validSchedules,
          weekDays,
          currentGameWeek: targetGameWeek,
          selectedGameWeek: selectedWeek,
          gameWeekEvents: gameWeekEvents.map((e) => ({
            id: e.id,
            name: e.name,
            deadline_time: e.deadline_time,
          })),
          availableWeeks,
          canGoPrevious,
          canGoNext,
          isLoading: false,
          error: null,
        });
      } catch (error) {
        console.error("❌ Failed to fetch weekly schedule:", error);
        setState({
          schedule: [],
          weekDays: [],
          currentGameWeek: null,
          selectedGameWeek: null,
          gameWeekEvents: [],
          availableWeeks: [],
          canGoPrevious: false,
          canGoNext: false,
          isLoading: false,
          error: (error as Error).message,
        });
      }
    };

    fetchSchedule();
  }, [teamId, selectedWeek]);

  // Navigation functions
  const goToPreviousWeek = () => {
    if (state.canGoPrevious && state.currentGameWeek) {
      const currentIndex = state.availableWeeks.indexOf(state.currentGameWeek);
      if (currentIndex > 0) {
        setSelectedWeek(state.availableWeeks[currentIndex - 1]);
      }
    }
  };

  const goToNextWeek = () => {
    if (state.canGoNext && state.currentGameWeek) {
      const currentIndex = state.availableWeeks.indexOf(state.currentGameWeek);
      if (currentIndex < state.availableWeeks.length - 1) {
        setSelectedWeek(state.availableWeeks[currentIndex + 1]);
      }
    }
  };

  const resetToCurrentWeek = () => {
    setSelectedWeek(null);
  };

  return {
    ...state,
    goToPreviousWeek,
    goToNextWeek,
    resetToCurrentWeek,
  };
};
