import { useState } from 'react';
import './App.css';

function App() {
  const [cookieStatus, setCookieStatus] = useState<'not_set' | 'checking' | 'valid' | 'invalid'>('not_set');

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
              <p>Cookie not configured yet</p>
              <p className="text-sm mt-2">
                See step 002 for instructions on how to extract your cookie
              </p>
            </div>
          )}

          {cookieStatus === 'checking' && (
            <p className="text-blue-400">Checking cookie...</p>
          )}

          {cookieStatus === 'valid' && (
            <p className="text-green-400">✓ Authenticated</p>
          )}

          {cookieStatus === 'invalid' && (
            <p className="text-red-400">❌ Cookie invalid or expired</p>
          )}
        </div>

        {/* Placeholder */}
        <div className="bg-gray-800 rounded-lg p-4">
          <p className="text-gray-400 text-sm">
            Roster view will appear here...
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
