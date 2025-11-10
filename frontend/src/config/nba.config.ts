/**
 * NBA Fantasy API Configuration
 * Routes through local backend proxy to avoid CORS issues
 */
export const NBA_CONFIG = {
  // Base URL - local backend proxy
  BASE_URL: 'http://localhost:3001',

  // API endpoints (relative paths)
  API: {
    ME: '/api/me',
    MY_TEAM: '/api/my-team',
    BOOTSTRAP: '/api/bootstrap-static',
    ELEMENT_SUMMARY: '/api/element-summary',
    FIXTURES: '/api/fixtures',
  },
} as const;
