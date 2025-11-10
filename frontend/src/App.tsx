import { useState, useEffect } from 'react';
import { NBAApiService } from './services/nba-api.service';
import { WeeklyScheduleTable } from './components/WeeklyScheduleTable';
import { useWeeklySchedule } from './hooks/useWeeklySchedule';
import './App.css';

function App() {
  const [cookieStatus, setCookieStatus] = useState<'not_set' | 'checking' | 'valid' | 'invalid'>('not_set');
  const [teamId, setTeamId] = useState<number | null>(null);

  useEffect(() => {
    // Verify authentication through backend proxy
    const verifyAuth = async () => {
      setCookieStatus('checking');

      try {
        const apiClient = new NBAApiService();
        const id = await apiClient.verifyAuth();

        if (id) {
          setCookieStatus('valid');
          setTeamId(id);
        } else {
          setCookieStatus('invalid');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setCookieStatus('invalid');
      }
    };

    verifyAuth();
  }, []);

  // Fetch weekly schedule
  const {
    schedule,
    weekDays,
    currentGameWeek,
    gameWeekEvents,
    canGoPrevious,
    canGoNext,
    goToPreviousWeek,
    goToNextWeek,
    isLoading,
    error
  } = useWeeklySchedule(teamId);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <h1 className="text-4xl font-heading font-bold uppercase tracking-wider mb-4">
          NBA Fantasy Scout
        </h1>
        <p className="text-gray-400 mb-6">
          Your advanced player analysis tool
        </p>

        {/* Cookie Status */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <h2 className="text-xl font-semibold mb-2">Authentication Status</h2>

          {cookieStatus === 'not_set' && (
            <div className="text-gray-400">
              <p className="mb-2">⚠️ Backend not running or cookie not configured</p>
              <div className="bg-gray-900 rounded p-3 text-sm">
                <p className="font-semibold mb-2">To get started:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Make sure backend server is running (<code className="text-blue-400">cd backend && npm start</code>)</li>
                  <li>Ensure backend/.env has your NBA Fantasy cookie</li>
                </ol>
                <p className="mt-3 text-gray-500">
                  See <code>docs/steps/002-client-and-auth.md</code> for detailed instructions
                </p>
              </div>
            </div>
          )}

          {cookieStatus === 'checking' && (
            <div className="flex items-center text-blue-400">
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-blue-500 mr-2"></div>
              <p>Verifying cookie...</p>
            </div>
          )}

          {cookieStatus === 'valid' && teamId && (
            <div className="text-green-400">
              <p className="font-semibold">✓ Authenticated</p>
              <p className="text-sm text-gray-400">Team ID: {teamId}</p>
            </div>
          )}

          {cookieStatus === 'invalid' && (
            <div className="text-red-400">
              <p className="font-semibold">❌ Cookie invalid or expired</p>
              <p className="text-sm mt-1">
                Your cookie may have expired. Extract a new one from your browser.
              </p>
            </div>
          )}
        </div>

        {/* Weekly Schedule */}
        {cookieStatus === 'valid' && teamId && (
          <WeeklyScheduleTable
            schedule={schedule}
            weekDays={weekDays}
            currentGameWeek={currentGameWeek}
            gameWeekEvents={gameWeekEvents}
            canGoPrevious={canGoPrevious}
            canGoNext={canGoNext}
            onPreviousWeek={goToPreviousWeek}
            onNextWeek={goToNextWeek}
            isLoading={isLoading}
            error={error}
          />
        )}
      </div>
    </div>
  );
}

export default App;
