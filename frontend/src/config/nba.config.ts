/**
 * NBA Fantasy API Configuration
 * Single source of truth for all NBA Fantasy URLs
 */
export const NBA_CONFIG = {
  // Base URL
  BASE_URL: 'https://en.nbafantasy.nba.com',

  // API endpoints (relative paths)
  API: {
    ME: '/api/me/',
    MY_TEAM: '/api/my-team',
    BOOTSTRAP: '/api/bootstrap-static/',
    ELEMENT_SUMMARY: '/api/element-summary',
    FIXTURES: '/api/fixtures/',
  },
} as const;
