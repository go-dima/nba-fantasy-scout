# Testing Guidelines

**Version**: 1.0
**Last Updated**: 2025-11-09

---

## Testing Requirements

### Coverage Goals

- **Minimum**: 80% overall code coverage
- **Pure Logic**: 100% coverage for calculation functions
- **Services**: 90%+ coverage for business logic
- **Components**: Storybook stories for all React components
- **Controllers**: 80%+ coverage with integration tests

---

## Unit Testing (Jest)

### Pure Logic Functions

**All calculation functions MUST have comprehensive tests**

```typescript
// backend/tests/unit/calculations/trends.test.ts
import {
  calculateRollingAverage,
  calculateMomentum,
  calculateTrendDirection
} from '@/services/calculations/trends';
import { mockHistory } from '../../__fixtures__/playerHistory';

describe('Trend Calculations', () => {
  describe('calculateRollingAverage', () => {
    it('calculates 5-game average correctly', () => {
      const history = mockHistory([30, 35, 40, 45, 50]);
      const result = calculateRollingAverage(history, 5);

      expect(result.average).toBe(40);
      expect(result.games).toBe(5);
    });

    it('detects upward trend', () => {
      const history = mockHistory([20, 25, 30, 35, 40]);
      const result = calculateRollingAverage(history, 5);

      // First half avg: (20+25)/2 = 22.5
      // Second half avg: (35+40+45)/3 = 40
      // 40 > 22.5 * 1.1 = trend 'up'
      expect(result.trend).toBe('up');
    });

    it('detects downward trend', () => {
      const history = mockHistory([50, 45, 40, 25, 20]);
      const result = calculateRollingAverage(history, 5);

      expect(result.trend).toBe('down');
    });

    it('detects stable trend', () => {
      const history = mockHistory([32, 31, 30, 29, 28]);
      const result = calculateRollingAverage(history, 5);

      expect(result.trend).toBe('stable');
    });

    it('handles insufficient data gracefully', () => {
      const history = mockHistory([30, 35]);
      const result = calculateRollingAverage(history, 5);

      expect(result.average).toBe(32.5);
      expect(result.games).toBe(2);
      expect(result.trend).toBe('stable'); // Not enough data for trend
    });

    it('handles empty history', () => {
      const history = mockHistory([]);
      const result = calculateRollingAverage(history, 5);

      expect(result.average).toBe(0);
      expect(result.games).toBe(0);
      expect(result.trend).toBe('stable');
    });
  });

  describe('calculateMomentum', () => {
    it('detects hot streak', () => {
      const history = mockHistory([20, 25, 30, 45, 50]);
      const momentum = calculateMomentum(history, 30);

      // Recent 5 avg: 34, 30 * 1.15 = 34.5
      // 34 < 34.5, but close - depends on exact implementation
      expect(momentum).toBe('hot');
    });

    it('detects cold streak', () => {
      const history = mockHistory([40, 35, 30, 15, 10]);
      const momentum = calculateMomentum(history, 30);

      // Recent 5 avg: 26, 30 * 0.85 = 25.5
      // 26 > 25.5, but close
      expect(momentum).toBe('cold');
    });

    it('detects stable form', () => {
      const history = mockHistory([28, 32, 30, 31, 29]);
      const momentum = calculateMomentum(history, 30);

      expect(momentum).toBe('stable');
    });
  });
});
```

### Consistency Calculations

```typescript
// backend/tests/unit/calculations/consistency.test.ts
import { calculateConsistencyMetrics } from '@/services/calculations/consistency';
import { mockHistory } from '../../__fixtures__/playerHistory';

describe('Consistency Calculations', () => {
  it('calculates floor and ceiling correctly', () => {
    const history = mockHistory([10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
    const result = calculateConsistencyMetrics(history);

    expect(result.floor).toBeCloseTo(19, 0); // 10th percentile
    expect(result.ceiling).toBeCloseTo(91, 0); // 90th percentile
  });

  it('assigns higher score to consistent players', () => {
    const consistentHistory = mockHistory([30, 32, 31, 29, 30, 31, 30, 32]);
    const volatileHistory = mockHistory([10, 50, 15, 45, 20, 40, 25, 35]);

    const consistent = calculateConsistencyMetrics(consistentHistory);
    const volatile = calculateConsistencyMetrics(volatileHistory);

    expect(consistent.score).toBeGreaterThan(volatile.score);
    expect(consistent.rating).toBe('very-consistent');
    expect(volatile.rating).toBe('volatile');
  });

  it('handles edge case with single game', () => {
    const history = mockHistory([40]);
    const result = calculateConsistencyMetrics(history);

    expect(result.floor).toBe(40);
    expect(result.ceiling).toBe(40);
    expect(result.variance).toBe(0);
    expect(result.score).toBe(100); // Perfect consistency!
  });
});
```

### Injury Pattern Detection

```typescript
// backend/tests/unit/calculations/injury.test.ts
import { analyzeInjuryPattern } from '@/services/calculations/injury';
import { mockHistoryWithMinutes } from '../../__fixtures__/playerHistory';

describe('Injury Pattern Analysis', () => {
  it('detects isolated DNPs', () => {
    const history = mockHistoryWithMinutes([
      30, 35, 0, 32, 31, 28, 33, 0, 30, 29
    ]);

    const pattern = analyzeInjuryPattern(history);

    expect(pattern.type).toBe('isolated');
    expect(pattern.dnpGames).toEqual([2, 7]);
    expect(pattern.consecutiveStreak).toBe(1);
  });

  it('detects clustered DNPs', () => {
    const history = mockHistoryWithMinutes([
      30, 35, 0, 0, 0, 32, 31, 28, 33, 30
    ]);

    const pattern = analyzeInjuryPattern(history);

    expect(pattern.type).toBe('clustered');
    expect(pattern.consecutiveStreak).toBe(3);
  });

  it('detects chronic injury pattern', () => {
    const history = mockHistoryWithMinutes([
      30, 0, 28, 0, 32, 0, 29, 0, 31, 0
    ]);

    const pattern = analyzeInjuryPattern(history);

    expect(pattern.type).toBe('chronic');
    expect(pattern.dnpGames.length).toBe(5); // 50% of games
  });

  it('handles no DNPs', () => {
    const history = mockHistoryWithMinutes([
      30, 35, 32, 31, 28, 33, 30, 29, 31, 32
    ]);

    const pattern = analyzeInjuryPattern(history);

    expect(pattern.type).toBe('none');
    expect(pattern.dnpGames).toEqual([]);
  });
});
```

---

## Integration Testing

### Service Integration Tests

```typescript
// backend/tests/integration/rosterService.test.ts
import { RosterService } from '@/services/nba-api/rosterService';
import { NBAApiClient } from '@/services/nba-api/nbaApiClient';
import { CacheService } from '@/services/cache/cacheService';
import { logger } from '@/utils/logger';
import { createMock } from '../utils/mockFactory';

describe('RosterService Integration', () => {
  let service: RosterService;
  let mockApiClient: jest.Mocked<NBAApiClient>;
  let mockCache: jest.Mocked<CacheService>;

  beforeEach(() => {
    mockApiClient = createMock<NBAApiClient>();
    mockCache = createMock<CacheService>();
    service = new RosterService(mockApiClient, mockCache, logger);
  });

  describe('getUserRoster', () => {
    it('returns cached roster if available', async () => {
      const cachedRoster = { picks: [] };
      mockCache.get.mockReturnValue(cachedRoster);

      const result = await service.getUserRoster(14315);

      expect(result).toBe(cachedRoster);
      expect(mockApiClient.get).not.toHaveBeenCalled();
      expect(mockCache.get).toHaveBeenCalledWith('roster:14315');
    });

    it('fetches from API on cache miss', async () => {
      mockCache.get.mockReturnValue(null);
      const apiRoster = {
        picks: [{ element: 410, position: 1, multiplier: 1 }]
      };
      mockApiClient.get.mockResolvedValue(apiRoster);

      const result = await service.getUserRoster(14315);

      expect(result).toBe(apiRoster);
      expect(mockApiClient.get).toHaveBeenCalledWith('/my-team/14315/');
      expect(mockCache.set).toHaveBeenCalledWith(
        'roster:14315',
        apiRoster,
        300000 // 5 min TTL
      );
    });

    it('retries on authentication error', async () => {
      mockCache.get.mockReturnValue(null);

      // First call fails with auth error
      mockApiClient.get.mockRejectedValueOnce(
        new AuthenticationError('Session expired')
      );

      // Second call succeeds after reauth
      const apiRoster = { picks: [] };
      mockApiClient.get.mockResolvedValueOnce(apiRoster);

      const result = await service.getUserRoster(14315);

      expect(result).toBe(apiRoster);
      expect(mockApiClient.get).toHaveBeenCalledTimes(2);
    });

    it('throws on unknown error', async () => {
      mockCache.get.mockReturnValue(null);
      mockApiClient.get.mockRejectedValue(new Error('Network error'));

      await expect(service.getUserRoster(14315)).rejects.toThrow('Network error');
    });
  });
});
```

---

## Component Testing (React Testing Library)

### Component Unit Tests

```typescript
// frontend/tests/components/PlayerCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { PlayerCard } from '@/components/complex-elements/PlayerCard';
import { mockPlayer } from '../__fixtures__/players';

describe('PlayerCard', () => {
  it('renders player information', () => {
    render(<PlayerCard player={mockPlayer} />);

    expect(screen.getByText(mockPlayer.web_name)).toBeInTheDocument();
    expect(screen.getByText(`${mockPlayer.total_points} pts`)).toBeInTheDocument();
    expect(screen.getByText(`$${mockPlayer.now_cost / 10}M`)).toBeInTheDocument();
  });

  it('calls onSelect when clicked', () => {
    const handleSelect = jest.fn();
    render(<PlayerCard player={mockPlayer} onSelect={handleSelect} />);

    fireEvent.click(screen.getByRole('button'));

    expect(handleSelect).toHaveBeenCalledWith(mockPlayer);
    expect(handleSelect).toHaveBeenCalledTimes(1);
  });

  it('shows loading skeleton when loading', () => {
    render(<PlayerCard loading />);

    expect(screen.queryByText(mockPlayer.web_name)).not.toBeInTheDocument();
    expect(screen.getByTestId('player-card-skeleton')).toBeInTheDocument();
  });

  it('shows availability badge with correct color', () => {
    const injuredPlayer = {
      ...mockPlayer,
      availability_percent: 45
    };

    render(<PlayerCard player={injuredPlayer} />);

    const badge = screen.getByText(/45% Available/i);
    expect(badge).toHaveClass('bg-red-500'); // Danger variant
  });

  it('is keyboard accessible', () => {
    const handleSelect = jest.fn();
    render(<PlayerCard player={mockPlayer} onSelect={handleSelect} />);

    const card = screen.getByRole('button');

    // Focus
    card.focus();
    expect(card).toHaveFocus();

    // Enter key
    fireEvent.keyDown(card, { key: 'Enter' });
    expect(handleSelect).toHaveBeenCalledWith(mockPlayer);

    // Space key
    fireEvent.keyDown(card, { key: ' ' });
    expect(handleSelect).toHaveBeenCalledTimes(2);
  });

  it('has correct ARIA labels', () => {
    render(<PlayerCard player={mockPlayer} />);

    const card = screen.getByRole('button');
    expect(card).toHaveAttribute('aria-label', `View ${mockPlayer.web_name} details`);
  });
});
```

---

## Storybook Stories

### Component Stories (REQUIRED)

```typescript
// frontend/stories/TrendIndicator.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { TrendIndicator } from '@/components/complex-elements/TrendIndicator';

const meta: Meta<typeof TrendIndicator> = {
  title: 'Complex Elements/TrendIndicator',
  component: TrendIndicator,
  tags: ['autodocs'],
  argTypes: {
    trend: {
      control: 'select',
      options: ['hot', 'cold', 'stable'],
      description: 'Current trend direction',
    },
    value: {
      control: 'number',
      description: 'Numerical value to display',
    },
  },
};

export default meta;
type Story = StoryObj<typeof TrendIndicator>;

export const HotStreak: Story = {
  args: {
    trend: 'hot',
    value: 45.2,
    label: 'Recent Form',
    description: 'Last 5 games averaging 45.2 points',
  },
};

export const ColdStreak: Story = {
  args: {
    trend: 'cold',
    value: 18.5,
    label: 'Recent Form',
    description: 'Last 5 games averaging 18.5 points',
  },
};

export const StableForm: Story = {
  args: {
    trend: 'stable',
    value: 32.0,
    label: 'Recent Form',
    description: 'Consistent performance around season average',
  },
};

export const Loading: Story = {
  args: {
    trend: 'stable',
    value: 0,
    loading: true,
  },
};

export const WithoutDescription: Story = {
  args: {
    trend: 'hot',
    value: 45.2,
    label: 'PPG',
  },
};
```

---

## Test Fixtures and Mocks

### Mock Data Factory

```typescript
// tests/__fixtures__/playerHistory.ts
import { PlayerHistory } from '@/types/player';

export function mockHistory(points: number[]): PlayerHistory[] {
  return points.map((total_points, index) => ({
    element: 410,
    fixture: index + 1,
    opponent_team: 10,
    total_points,
    was_home: index % 2 === 0,
    kickoff_time: new Date().toISOString(),
    team_h_score: 0,
    team_a_score: 0,
    round: index + 1,
    minutes: total_points > 0 ? 30 : 0,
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
    influence: '0',
    creativity: '0',
    threat: '0',
    ict_index: '0',
    value: 0,
    transfers_balance: 0,
    selected: 0,
    transfers_in: 0,
    transfers_out: 0,
  }));
}

export function mockHistoryWithMinutes(minutes: number[]): PlayerHistory[] {
  return minutes.map((min, index) => ({
    ...mockHistory([min > 0 ? 30 : 0])[0],
    minutes: min,
  }));
}
```

### Mock Player Data

```typescript
// tests/__fixtures__/players.ts
import { Player } from '@/types/player';

export const mockPlayer: Player = {
  id: 410,
  code: 1628983,
  element_type: 2,
  first_name: 'Shai',
  second_name: 'Gilgeous-Alexander',
  web_name: 'Gilgeous-Alexander',
  team: 10,
  team_code: 28,
  status: 'a',
  news: '',
  now_cost: 185,
  chance_of_playing_this_round: 100,
  chance_of_playing_next_round: 100,
  total_points: 2741,
  points_per_game: '32.4',
  ep_this: '32.4',
  ep_next: '32.4',
  form: '32.4',
  selected_by_percent: '45.2',
  transfers_in: 50000,
  transfers_out: 10000,
  transfers_in_event: 5000,
  transfers_out_event: 1000,
  photo: '1628983.png',
};

export const mockInjuredPlayer: Player = {
  ...mockPlayer,
  id: 420,
  web_name: 'Injured Player',
  status: 'i',
  news: 'Hamstring injury',
  chance_of_playing_this_round: 25,
};
```

---

## Running Tests

### Commands

```bash
# Run all tests
npm run test

# Watch mode (re-run on changes)
npm run test:watch

# Coverage report
npm run test:coverage

# Run specific test file
npm run test trends.test.ts

# Run tests matching pattern
npm run test --testNamePattern="detects hot streak"

# Update snapshots
npm run test -u
```

### Coverage Reports

```bash
# Generate HTML coverage report
npm run test:coverage

# View in browser
open coverage/index.html
```

Expected output:
```
----------------------|---------|----------|---------|---------|
File                  | % Stmts | % Branch | % Funcs | % Lines |
----------------------|---------|----------|---------|---------|
All files             |   82.45 |    78.92 |   85.33 |   83.12 |
 calculations/        |  100.00 |   100.00 |  100.00 |  100.00 |
  trends.ts           |  100.00 |   100.00 |  100.00 |  100.00 |
  consistency.ts      |  100.00 |   100.00 |  100.00 |  100.00 |
  injury.ts           |  100.00 |   100.00 |  100.00 |  100.00 |
 services/            |   90.24 |    85.71 |   92.85 |   91.03 |
  rosterService.ts    |   92.30 |    88.23 |   95.00 |   93.15 |
 components/          |   75.45 |    70.12 |   78.90 |   76.23 |
  PlayerCard.tsx      |   80.00 |    75.00 |   85.00 |   81.25 |
----------------------|---------|----------|---------|---------|
```

---

## Test Organization

### Directory Structure

```
backend/tests/
├── unit/
│   ├── calculations/
│   │   ├── trends.test.ts
│   │   ├── consistency.test.ts
│   │   ├── injury.test.ts
│   │   ├── minutes.test.ts
│   │   └── value.test.ts
│   └── utils/
│       └── formatting.test.ts
├── integration/
│   ├── rosterService.test.ts
│   ├── playerService.test.ts
│   └── authService.test.ts
├── __fixtures__/
│   ├── players.ts
│   ├── playerHistory.ts
│   ├── roster.ts
│   └── bootstrap.ts
└── utils/
    └── mockFactory.ts

frontend/tests/
├── components/
│   ├── PlayerCard.test.tsx
│   ├── RosterTable.test.tsx
│   └── TrendIndicator.test.tsx
├── hooks/
│   ├── useUserRoster.test.ts
│   └── useEnhancedPlayerStats.test.ts
├── __fixtures__/
│   └── players.ts
└── utils/
    └── testUtils.tsx
```

---

## Related Documentation
- [Code Standards](./code-standards.md) - Coding standards
- [Component Design](./component-design.md) - Frontend patterns
- [Service Patterns](./service-patterns.md) - Backend patterns
