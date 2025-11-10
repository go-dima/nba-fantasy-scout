import type { Team } from "../types/nba.types";

export interface GameInfo {
  opponent: Team;
  isHome: boolean;
  kickoffTime: string;
  points?: number; // Fantasy points scored (only for finished games)
  finished?: boolean; // Whether the game has finished
}

export interface PlayerSchedule {
  playerId: number;
  playerName: string;
  teamName: string;
  position: string;
  elementType: number; // 1 = Guard (Back Court), 2 = Forward (Front Court)
  gamesByDay: Record<string, GameInfo | null>; // Event ID as key (e.g., "21", "22", etc.)
}

interface GameWeekEvent {
  id: number;
  name: string;
  deadline_time: string;
}

interface WeeklyScheduleTableProps {
  schedule: PlayerSchedule[];
  weekDays: string[]; // Array of event IDs as strings (e.g., ["21", "22", "23", ...])
  currentGameWeek: number | null; // Game week number (e.g., 4)
  gameWeekEvents: GameWeekEvent[];
  canGoPrevious: boolean;
  canGoNext: boolean;
  onPreviousWeek: () => void;
  onNextWeek: () => void;
  isLoading: boolean;
  error: string | null;
}

export const WeeklyScheduleTable = ({
  schedule,
  weekDays,
  currentGameWeek,
  gameWeekEvents,
  canGoPrevious,
  canGoNext,
  onPreviousWeek,
  onNextWeek,
  isLoading,
  error,
}: WeeklyScheduleTableProps) => {
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-gray-400">Loading weekly schedule...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded">
        <p className="font-semibold">Failed to load schedule</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (schedule.length === 0) {
    return (
      <div className="bg-gray-800 rounded-lg p-4">
        <p className="text-gray-400 text-sm">No roster data available.</p>
      </div>
    );
  }

  // Separate players by position
  // element_type: 1 = Guard (Back Court), 2 = Forward (Front Court)
  const frontCourt = schedule.filter((p) => p.elementType === 2); // Forwards
  const backCourt = schedule.filter((p) => p.elementType === 1); // Guards

  // Find the next upcoming game day (first day with games scheduled)
  const upcomingDayIndex = weekDays.findIndex((day) => {
    // Check if this day has any games
    const hasGames = schedule.some((player) => player.gamesByDay[day] !== null);
    return hasGames;
  });

  const renderPlayerRows = (players: PlayerSchedule[], borderColor: string) => {
    return players.map((player) => (
      <tr
        key={player.playerId}
        className={`border-b border-gray-700 hover:bg-gray-750 border-l-4 ${borderColor}`}
      >
        <td className="py-3 px-4 sticky left-0 bg-gray-800 z-10 h-16">
          <div className="font-semibold text-white">{player.playerName}</div>
          <div className="text-sm text-gray-400">
            {player.teamName} • {player.position}
          </div>
        </td>
        {weekDays.map((day, dayIndex) => {
          const game = player.gamesByDay[day];
          const isUpcomingDay = dayIndex === upcomingDayIndex;

          if (!game) {
            return (
              <td
                key={day}
                className={`py-3 px-4 text-center h-16 ${isUpcomingDay ? 'bg-yellow-900/20' : ''}`}
              >
                <div className="text-gray-600">-</div>
              </td>
            );
          }

          const time = new Date(game.kickoffTime).toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
          });

          // Determine background color based on game status
          let bgColor = 'bg-blue-900/20'; // Upcoming game (default)
          if (game.finished) {
            bgColor = 'bg-green-900/20'; // Finished game
          } else if (isUpcomingDay) {
            bgColor = 'bg-yellow-500/30'; // Next upcoming day
          }

          return (
            <td
              key={day}
              className={`py-3 px-4 text-center h-16 ${bgColor}`}
            >
              <div className="text-white font-semibold">
                {game.isHome ? "vs" : "@"} {game.opponent.short_name}
              </div>
              {game.finished && game.points !== undefined ? (
                // Show points for finished games
                <div className="text-sm font-bold text-green-400">
                  {game.points} pts
                </div>
              ) : (
                // Show time for upcoming games
                <div className="text-xs text-gray-400">{time}</div>
              )}
            </td>
          );
        })}
      </tr>
    ));
  };

  return (
    <div className="bg-gray-800 rounded-lg p-4 overflow-x-auto">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-white">Game Week Schedule</h2>

        {/* Week Navigation */}
        <div className="flex items-center gap-3">
          <button
            onClick={onPreviousWeek}
            disabled={!canGoPrevious}
            className={`px-3 py-1 rounded text-sm font-semibold transition-colors ${
              canGoPrevious
                ? 'bg-gray-700 text-white hover:bg-gray-600'
                : 'bg-gray-900 text-gray-600 cursor-not-allowed'
            }`}
            title="Previous week"
          >
            ← Previous
          </button>

          {currentGameWeek && (
            <div className="text-white text-lg font-semibold px-2">
              GW {currentGameWeek}
            </div>
          )}

          <button
            onClick={onNextWeek}
            disabled={!canGoNext}
            className={`px-3 py-1 rounded text-sm font-semibold transition-colors ${
              canGoNext
                ? 'bg-gray-700 text-white hover:bg-gray-600'
                : 'bg-gray-900 text-gray-600 cursor-not-allowed'
            }`}
            title="Next week"
          >
            Next →
          </button>
        </div>
      </div>

      <table className="w-full min-w-max text-left">
        <thead>
          <tr className="border-b border-gray-700">
            <th className="py-3 px-4 text-gray-300 font-semibold sticky left-0 bg-gray-800 z-10">
              Player
            </th>
            {weekDays.map((eventId, index) => {
              const isUpcomingDay = index === upcomingDayIndex;

              // Find the event data for this sub-week
              const event = gameWeekEvents.find((e) => e.id.toString() === eventId);

              // Extract sub-week number from event name (e.g., "Gameweek 4 - Day 3" -> 3)
              let subWeekNum = index + 1;
              if (event) {
                const match = event.name.match(/Day (\d+)/);
                if (match) {
                  subWeekNum = parseInt(match[1], 10);
                }
              }

              // Find earliest game time for this sub-week to show actual date
              let earliestKickoff: string | null = null;
              schedule.forEach((player) => {
                const game = player.gamesByDay[eventId];
                if (game && (!earliestKickoff || game.kickoffTime < earliestKickoff)) {
                  earliestKickoff = game.kickoffTime;
                }
              });

              // Format date if we have a game scheduled
              let dateDisplay = "";
              if (earliestKickoff) {
                const date = new Date(earliestKickoff);
                dateDisplay = date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                });
              }

              return (
                <th
                  key={eventId}
                  className={`py-3 px-4 text-gray-300 font-semibold text-center ${
                    isUpcomingDay ? 'bg-yellow-900/20' : ''
                  }`}
                >
                  <div className={isUpcomingDay ? 'text-yellow-400' : ''}>
                    GW{currentGameWeek}.{subWeekNum}
                  </div>
                  <div className={`text-xs ${isUpcomingDay ? 'text-yellow-500' : 'text-gray-500'}`}>
                    {dateDisplay || "-"}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {/* Front Court Section */}
          {frontCourt.length > 0 && (
            <>
              <tr className="bg-gray-750">
                <td
                  colSpan={weekDays.length + 1}
                  className="py-2 px-4 text-sm font-semibold text-red-400 border-l-4 border-red-600"
                >
                  FRONT COURT
                </td>
              </tr>
              {renderPlayerRows(frontCourt, "border-l-red-600")}
            </>
          )}

          {/* Back Court Section */}
          {backCourt.length > 0 && (
            <>
              <tr className="bg-gray-750">
                <td
                  colSpan={weekDays.length + 1}
                  className="py-2 px-4 text-sm font-semibold text-blue-400 border-l-4 border-blue-600"
                >
                  BACK COURT
                </td>
              </tr>
              {renderPlayerRows(backCourt, "border-l-blue-600")}
            </>
          )}
        </tbody>
      </table>
    </div>
  );
};
