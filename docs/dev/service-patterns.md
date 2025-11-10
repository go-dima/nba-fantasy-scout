# Backend Service Patterns

**Version**: 1.0
**Last Updated**: 2025-11-09

---

## Service Layer Architecture

### Single Responsibility Principle

Each service has **ONE** job and does it well.

✅ **GOOD - Focused Services**

```typescript
// auth/authService.ts - ONLY handles authentication
export class AuthService {
  async login(email: string, password: string): Promise<Cookie[]> {
    // Puppeteer login logic
  }

  async validateSession(cookies: Cookie[]): Promise<boolean> {
    // Check if cookies are still valid
  }

  async refreshSession(): Promise<Cookie[]> {
    // Re-authenticate if session expired
  }
}

// nba-api/rosterService.ts - ONLY handles roster data
export class RosterService {
  constructor(
    private apiClient: NBAApiClient,
    private cache: CacheService
  ) {}

  async getUserRoster(teamId: number): Promise<Roster> {
    // Fetch and return roster
  }

  async getStartingLineup(teamId: number): Promise<Player[]> {
    // Filter roster to starting 5
  }

  async getBench(teamId: number): Promise<Player[]> {
    // Filter roster to bench players
  }
}

// calculations/trends.ts - ONLY calculates trends
export function calculateRollingAverage(
  history: PlayerHistory[],
  window: number
): RollingAverageData {
  // Calculate rolling average
}

export function calculateMomentum(
  history: PlayerHistory[],
  seasonAvg: number
): 'hot' | 'cold' | 'stable' {
  // Determine momentum
}
```

❌ **BAD - Mixed Responsibilities**

```typescript
// This service does TOO MUCH
export class NBAService {
  async login() { }           // Should be in AuthService
  async getPlayers() { }      // Should be in PlayerService
  async calculateStats() { }  // Should be in CalculationService
  async renderUI() { }        // Should NEVER be in backend!
  async saveToDatabase() { }  // Out of scope for this project
}
```

---

## Dependency Injection

### Inject Dependencies, Don't Create Them

✅ **GOOD - Testable, Flexible**

```typescript
export class RosterService {
  constructor(
    private apiClient: NBAApiClient,
    private cache: CacheService,
    private logger: Logger
  ) {}

  async getUserRoster(teamId: number): Promise<Roster> {
    this.logger.info('Fetching roster', { teamId });

    // Check cache first
    const cached = this.cache.get(`roster:${teamId}`);
    if (cached) {
      this.logger.info('Cache hit', { teamId });
      return cached;
    }

    // Fetch from API
    const data = await this.apiClient.get(`/my-team/${teamId}/`);

    // Cache for 5 minutes
    this.cache.set(`roster:${teamId}`, data, 300000);

    return data;
  }
}

// Easy to test with mocks
const mockApiClient = createMock<NBAApiClient>();
const mockCache = createMock<CacheService>();
const mockLogger = createMock<Logger>();

const service = new RosterService(mockApiClient, mockCache, mockLogger);
```

❌ **BAD - Tight Coupling, Hard to Test**

```typescript
export class RosterService {
  async getUserRoster(teamId: number): Promise<Roster> {
    // Creating dependencies inside method - can't mock in tests!
    const apiClient = new NBAApiClient();
    const cache = new CacheService();

    const cached = cache.get(`roster:${teamId}`);
    if (cached) return cached;

    const data = await apiClient.get(`/my-team/${teamId}/`);
    cache.set(`roster:${teamId}`, data, 300000);

    return data;
  }
}
```

### Dependency Injection Container

```typescript
// services/container.ts
import { NBAApiClient } from './nba-api/nbaApiClient';
import { CacheService } from './cache/cacheService';
import { AuthService } from './auth/authService';
import { RosterService } from './nba-api/rosterService';
import { PlayerService } from './nba-api/playerService';
import { logger } from '@/utils/logger';

// Create shared instances
const cache = new CacheService();
const apiClient = new NBAApiClient();
const authService = new AuthService(logger);

// Inject dependencies
export const rosterService = new RosterService(apiClient, cache, logger);
export const playerService = new PlayerService(apiClient, cache, logger);

// Export container
export const services = {
  auth: authService,
  roster: rosterService,
  player: playerService,
  cache,
  apiClient,
};
```

---

## Error Handling

### Custom Error Types

```typescript
// utils/errors.ts

export class AuthenticationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class NBAApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public endpoint: string,
    public response?: unknown
  ) {
    super(message);
    this.name = 'NBAApiError';
  }
}

export class CacheError extends Error {
  constructor(message: string, public key: string) {
    super(message);
    this.name = 'CacheError';
  }
}

export class ValidationError extends Error {
  constructor(
    message: string,
    public field: string,
    public value: unknown
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}
```

### Error Handling in Services

```typescript
export class RosterService {
  async getUserRoster(teamId: number): Promise<Roster> {
    try {
      const roster = await this.apiClient.get(`/my-team/${teamId}/`);
      return roster;
    } catch (error) {
      if (error instanceof AuthenticationError) {
        // Re-authenticate and retry
        this.logger.warn('Authentication expired, refreshing session');
        await this.authService.refreshSession();
        return this.getUserRoster(teamId); // Retry once
      }

      if (error instanceof NBAApiError) {
        if (error.statusCode === 429) {
          // Rate limited - back off exponentially
          this.logger.warn('Rate limited, backing off');
          await this.delay(60000); // Wait 1 minute
          return this.getUserRoster(teamId); // Retry once
        }

        if (error.statusCode === 404) {
          // Team not found
          throw new ValidationError('Team not found', 'teamId', teamId);
        }
      }

      // Unknown error - log and re-throw
      this.logger.error('Failed to fetch roster', error, { teamId });
      throw error;
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

### Controller Error Handling

```typescript
// controllers/rosterController.ts
import { Request, Response, NextFunction } from 'express';

export async function getUserRoster(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const teamId = parseInt(req.params.teamId);

    if (isNaN(teamId)) {
      throw new ValidationError('Invalid team ID', 'teamId', req.params.teamId);
    }

    const roster = await rosterService.getUserRoster(teamId);
    res.json(roster);
  } catch (error) {
    next(error); // Pass to error middleware
  }
}

// Error middleware
export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  logger.error('Request error', error, {
    method: req.method,
    url: req.url,
    body: req.body,
  });

  if (error instanceof ValidationError) {
    return res.status(400).json({
      error: 'Validation Error',
      message: error.message,
      field: error.field,
    });
  }

  if (error instanceof AuthenticationError) {
    return res.status(401).json({
      error: 'Authentication Error',
      message: error.message,
    });
  }

  if (error instanceof NBAApiError) {
    return res.status(error.statusCode).json({
      error: 'NBA API Error',
      message: error.message,
      endpoint: error.endpoint,
    });
  }

  // Unknown error
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'An unexpected error occurred',
  });
}
```

---

## Logging

### Structured Logging

```typescript
// utils/logger.ts
interface LogContext {
  [key: string]: unknown;
}

class Logger {
  private log(level: string, message: string, error?: Error, context?: LogContext) {
    const logEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      ...(error && {
        error: error.message,
        stack: error.stack,
      }),
      ...context,
    };

    const output = JSON.stringify(logEntry);

    switch (level) {
      case 'error':
        console.error(output);
        break;
      case 'warn':
        console.warn(output);
        break;
      default:
        console.log(output);
    }
  }

  info(message: string, context?: LogContext) {
    this.log('info', message, undefined, context);
  }

  warn(message: string, context?: LogContext) {
    this.log('warn', message, undefined, context);
  }

  error(message: string, error?: Error, context?: LogContext) {
    this.log('error', message, error, context);
  }

  debug(message: string, context?: LogContext) {
    if (process.env.NODE_ENV === 'development') {
      this.log('debug', message, undefined, context);
    }
  }
}

export const logger = new Logger();
```

### Usage in Services

```typescript
export class RosterService {
  async getUserRoster(teamId: number): Promise<Roster> {
    logger.info('Fetching roster', { teamId });

    const cached = this.cache.get(`roster:${teamId}`);
    if (cached) {
      logger.debug('Cache hit', { teamId, key: `roster:${teamId}` });
      return cached;
    }

    logger.debug('Cache miss, fetching from API', { teamId });

    try {
      const data = await this.apiClient.get(`/my-team/${teamId}/`);
      logger.info('Roster fetched successfully', {
        teamId,
        players: data.picks.length,
      });

      this.cache.set(`roster:${teamId}`, data, 300000);
      return data;
    } catch (error) {
      logger.error('Failed to fetch roster', error, {
        teamId,
        endpoint: `/my-team/${teamId}/`,
      });
      throw error;
    }
  }
}
```

---

## Caching Strategy

### Cache Service Implementation

```typescript
// services/cache/cacheService.ts
interface CacheEntry<T> {
  data: T;
  expiry: number;
}

export class CacheService {
  private cache = new Map<string, CacheEntry<unknown>>();

  set<T>(key: string, data: T, ttl: number): void {
    const expiry = Date.now() + ttl;
    this.cache.set(key, { data, expiry });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    // Check if expired
    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  // Clean up expired entries periodically
  startCleanup(intervalMs: number = 60000): void {
    setInterval(() => {
      const now = Date.now();
      for (const [key, entry] of this.cache.entries()) {
        if (now > entry.expiry) {
          this.cache.delete(key);
        }
      }
    }, intervalMs);
  }
}
```

### Cache Keys Convention

```typescript
// Consistent cache key patterns
const CACHE_KEYS = {
  roster: (teamId: number) => `roster:${teamId}`,
  player: (playerId: number) => `player:${playerId}`,
  playerSummary: (playerId: number) => `player:${playerId}:summary`,
  bootstrap: () => 'bootstrap:static',
  fixtures: (phase?: number) => phase ? `fixtures:phase:${phase}` : 'fixtures:all',
  enhancedStats: (playerId: number) => `enhanced:${playerId}`,
};

// Usage
const cached = cache.get(CACHE_KEYS.roster(14315));
cache.set(CACHE_KEYS.player(410), playerData, 300000);
```

### Cache TTL Configuration

```typescript
// config/cache.ts
export const CACHE_TTL = {
  BOOTSTRAP: 5 * 60 * 1000,      // 5 minutes
  PLAYER_SUMMARY: 1 * 60 * 1000, // 1 minute
  FIXTURES: 5 * 60 * 1000,       // 5 minutes
  ROSTER: 5 * 60 * 1000,         // 5 minutes
  CALCULATIONS: 5 * 60 * 1000,   // 5 minutes
};

// Usage
cache.set(CACHE_KEYS.bootstrap(), data, CACHE_TTL.BOOTSTRAP);
```

---

## API Client Pattern

### Authenticated HTTP Client

```typescript
// services/nba-api/nbaApiClient.ts
import axios, { AxiosInstance } from 'axios';

export class NBAApiClient {
  private client: AxiosInstance;

  constructor(
    private authService: AuthService,
    private logger: Logger
  ) {
    this.client = axios.create({
      baseURL: process.env.API_BASE_URL || 'https://en.nbafantasy.nba.com/api',
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        'Referer': 'https://en.nbafantasy.nba.com/',
        'Accept': 'application/json',
      },
    });

    // Add request interceptor to include cookies
    this.client.interceptors.request.use(async config => {
      const cookies = await this.authService.getCookies();
      if (cookies) {
        config.headers.Cookie = cookies.map(c => `${c.name}=${c.value}`).join('; ');
      }
      return config;
    });

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      response => response,
      async error => {
        if (error.response?.status === 401) {
          // Session expired
          throw new AuthenticationError('Session expired');
        }

        if (error.response?.status === 429) {
          // Rate limited
          throw new NBAApiError(
            'Rate limited',
            429,
            error.config.url
          );
        }

        throw new NBAApiError(
          error.message,
          error.response?.status || 500,
          error.config.url,
          error.response?.data
        );
      }
    );
  }

  async get<T>(endpoint: string): Promise<T> {
    this.logger.debug('API GET request', { endpoint });

    try {
      const response = await this.client.get<T>(endpoint);
      return response.data;
    } catch (error) {
      this.logger.error('API GET failed', error, { endpoint });
      throw error;
    }
  }

  async post<T>(endpoint: string, data: unknown): Promise<T> {
    this.logger.debug('API POST request', { endpoint });

    try {
      const response = await this.client.post<T>(endpoint, data);
      return response.data;
    } catch (error) {
      this.logger.error('API POST failed', error, { endpoint });
      throw error;
    }
  }
}
```

---

## Service Testing

### Unit Test Example

```typescript
// services/calculations/trends.test.ts
import { calculateRollingAverage } from './trends';
import { mockHistory } from '@/tests/__fixtures__/playerHistory';

describe('calculateRollingAverage', () => {
  it('calculates average correctly', () => {
    const history = mockHistory([30, 35, 40, 45, 50]);
    const result = calculateRollingAverage(history, 5);

    expect(result.average).toBe(40);
    expect(result.games).toBe(5);
  });

  it('detects upward trend', () => {
    const history = mockHistory([20, 25, 30, 35, 40]);
    const result = calculateRollingAverage(history, 5);

    expect(result.trend).toBe('up');
  });

  it('handles insufficient data', () => {
    const history = mockHistory([30, 35]);
    const result = calculateRollingAverage(history, 5);

    expect(result.average).toBe(32.5);
    expect(result.games).toBe(2);
  });
});
```

### Integration Test Example

```typescript
// services/nba-api/rosterService.test.ts
import { RosterService } from './rosterService';
import { createMock } from '@/tests/utils';

describe('RosterService', () => {
  let service: RosterService;
  let mockApiClient: jest.Mocked<NBAApiClient>;
  let mockCache: jest.Mocked<CacheService>;

  beforeEach(() => {
    mockApiClient = createMock<NBAApiClient>();
    mockCache = createMock<CacheService>();
    service = new RosterService(mockApiClient, mockCache, logger);
  });

  it('returns cached roster if available', async () => {
    const cachedRoster = { picks: [] };
    mockCache.get.mockReturnValue(cachedRoster);

    const result = await service.getUserRoster(14315);

    expect(result).toBe(cachedRoster);
    expect(mockApiClient.get).not.toHaveBeenCalled();
  });

  it('fetches from API on cache miss', async () => {
    mockCache.get.mockReturnValue(null);
    const apiRoster = { picks: [{ element: 410 }] };
    mockApiClient.get.mockResolvedValue(apiRoster);

    const result = await service.getUserRoster(14315);

    expect(result).toBe(apiRoster);
    expect(mockApiClient.get).toHaveBeenCalledWith('/my-team/14315/');
    expect(mockCache.set).toHaveBeenCalledWith('roster:14315', apiRoster, 300000);
  });
});
```

---

## Related Documentation
- [Code Standards](./code-standards.md) - General coding standards
- [Testing Guidelines](./testing-guidelines.md) - Testing standards
- [API Documentation](../discovered-endpoints.md) - NBA Fantasy API details
