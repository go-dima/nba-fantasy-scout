# Code Standards

**Version**: 1.0
**Last Updated**: 2025-11-09

---

## TypeScript Configuration

### Strict Mode Required

**Zero tolerance for type errors**

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "node"
  }
}
```

### TypeScript Rules

#### ❌ Never Use `any`
```typescript
// ❌ BAD
function processData(data: any) {
  return data.value;
}

// ✅ GOOD
interface DataInput {
  value: number;
  label: string;
}

function processData(data: DataInput) {
  return data.value;
}

// ✅ GOOD - If truly dynamic, use unknown
function processUnknown(data: unknown) {
  if (typeof data === 'object' && data !== null && 'value' in data) {
    return (data as { value: number }).value;
  }
  throw new Error('Invalid data');
}
```

#### ✅ Always Define Interfaces

```typescript
// ✅ GOOD - Explicit interface
interface PlayerStats {
  totalPoints: number;
  gamesPlayed: number;
  pointsPerGame: number;
}

function calculateValue(stats: PlayerStats): number {
  return stats.totalPoints / stats.gamesPlayed;
}

// ❌ BAD - Implicit any
function calculateValue(stats) {
  return stats.totalPoints / stats.gamesPlayed;
}
```

#### ✅ Use Type Inference Where Obvious

```typescript
// ✅ GOOD - Type inferred from literal
const apiUrl = 'https://en.nbafantasy.nba.com/api';

// ❌ UNNECESSARY - Don't over-specify obvious types
const apiUrl: string = 'https://en.nbafantasy.nba.com/api';

// ✅ GOOD - Type inferred from function return
const players = allPlayers.filter(p => p.team === 10);

// ❌ UNNECESSARY
const players: Player[] = allPlayers.filter(p => p.team === 10);
```

#### ✅ Export Types Alongside Implementations

```typescript
// ✅ GOOD - Export interface with implementation
export interface PlayerService {
  getPlayer(id: number): Promise<Player>;
  searchPlayers(query: string): Promise<Player[]>;
}

export class PlayerServiceImpl implements PlayerService {
  async getPlayer(id: number): Promise<Player> {
    // Implementation
  }

  async searchPlayers(query: string): Promise<Player[]> {
    // Implementation
  }
}
```

---

## ESLint Configuration

### Standard Rules

```json
{
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "plugin:jsx-a11y/recommended"
  ],
  "rules": {
    "no-console": "warn",
    "no-unused-vars": "error",
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/explicit-function-return-type": "off",
    "@typescript-eslint/explicit-module-boundary-types": "off",
    "react/react-in-jsx-scope": "off",
    "react/prop-types": "off"
  }
}
```

### Custom Rules

```json
{
  "rules": {
    "max-lines-per-function": ["warn", 100],
    "max-depth": ["warn", 3],
    "complexity": ["warn", 10],
    "no-magic-numbers": ["warn", {
      "ignore": [0, 1, -1],
      "ignoreArrayIndexes": true
    }]
  }
}
```

---

## Prettier Configuration

### Standard Formatting

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "avoid",
  "endOfLine": "lf"
}
```

### VSCode Integration

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

---

## Pre-commit Hooks

### Husky + lint-staged

**Automatically format and lint before commits**

```json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged",
      "pre-push": "npm run test"
    }
  },
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write",
      "git add"
    ],
    "*.{json,md}": [
      "prettier --write",
      "git add"
    ]
  }
}
```

### Setup

```bash
# Install dependencies
npm install --save-dev husky lint-staged

# Initialize husky
npx husky install

# Add pre-commit hook
npx husky add .husky/pre-commit "npx lint-staged"

# Add pre-push hook
npx husky add .husky/pre-push "npm run test"
```

---

## Environment Variables

### Configuration via .env

**Never hardcode - Always use environment variables**

```env
# Authentication
NBA_USERNAME=your-email@example.com
NBA_PASSWORD=your-password

# API Configuration
API_BASE_URL=https://en.nbafantasy.nba.com/api
PORT=3001
NODE_ENV=development

# Cache TTL (milliseconds)
CACHE_TTL_BOOTSTRAP=300000    # 5 minutes
CACHE_TTL_PLAYER=60000        # 1 minute
CACHE_TTL_CALCULATIONS=300000 # 5 minutes

# CORS
CORS_ORIGIN=http://localhost:5173

# Logging
LOG_LEVEL=info
```

### Template File

**Always provide `.env.example`**

```env
# .env.example
# Copy this file to .env and fill in actual values

# Authentication (required)
NBA_USERNAME=
NBA_PASSWORD=

# API Configuration
API_BASE_URL=https://en.nbafantasy.nba.com/api
PORT=3001
NODE_ENV=development

# Cache TTL in milliseconds
CACHE_TTL_BOOTSTRAP=300000
CACHE_TTL_PLAYER=60000
CACHE_TTL_CALCULATIONS=300000

# CORS
CORS_ORIGIN=http://localhost:5173

# Logging
LOG_LEVEL=info
```

### Usage in Code

```typescript
// ✅ GOOD - With fallbacks
const config = {
  apiBaseUrl: process.env.API_BASE_URL || 'https://en.nbafantasy.nba.com/api',
  port: parseInt(process.env.PORT || '3001'),
  nodeEnv: process.env.NODE_ENV || 'development',
  cache: {
    bootstrapTtl: parseInt(process.env.CACHE_TTL_BOOTSTRAP || '300000'),
    playerTtl: parseInt(process.env.CACHE_TTL_PLAYER || '60000'),
  }
};

// ❌ BAD - Hardcoded
const apiBaseUrl = 'https://en.nbafantasy.nba.com/api';

// ❌ BAD - No fallback
const port = parseInt(process.env.PORT);
```

### Security Rules

✅ **DO**:
- Add `.env` to `.gitignore`
- Provide `.env.example` template
- Use fallbacks for non-sensitive values
- Validate required variables on startup

❌ **DON'T**:
- Commit `.env` files
- Include credentials in code
- Use hardcoded values
- Assume env vars exist

---

## Naming Conventions

### Files

```
PascalCase for components:  PlayerCard.tsx, TrendIndicator.tsx
camelCase for utilities:    formatPrice.ts, calculateTrends.ts
kebab-case for stories:     player-card.stories.tsx
```

### Variables

```typescript
// PascalCase for types/interfaces/classes
interface PlayerStats { }
class AuthService { }
type TrendDirection = 'up' | 'down' | 'stable';

// camelCase for variables/functions
const playerData = {};
function calculateValue() { }

// UPPER_CASE for constants
const API_BASE_URL = 'https://en.nbafantasy.nba.com/api';
const MAX_RETRIES = 3;

// Prefix boolean with is/has/should
const isAuthenticated = true;
const hasError = false;
const shouldRetry = true;
```

### Components

```typescript
// Component files: PascalCase
PlayerCard.tsx
TrendIndicator.tsx
RosterTable.tsx

// Component names match filenames
export function PlayerCard() { }
export function TrendIndicator() { }
export function RosterTable() { }
```

---

## Code Organization

### File Structure

```typescript
// 1. Imports (external, then internal)
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { Player } from '@/types/player';
import { calculateTrends } from '@/utils/calculations';

// 2. Types/Interfaces
interface PlayerCardProps {
  player: Player;
  variant?: 'compact' | 'detailed';
}

// 3. Component
export function PlayerCard({ player, variant = 'compact' }: PlayerCardProps) {
  // 3a. Hooks
  const [expanded, setExpanded] = useState(false);
  const { data, isLoading } = useQuery(/* ... */);

  // 3b. Derived values
  const trends = calculateTrends(player.history);

  // 3c. Event handlers
  const handleClick = () => {
    setExpanded(!expanded);
  };

  // 3d. Render
  return (
    <div onClick={handleClick}>
      {/* JSX */}
    </div>
  );
}

// 4. Sub-components (if small and local)
function PlayerCardSkeleton() {
  return <div>Loading...</div>;
}
```

### Import Order

```typescript
// 1. External libraries
import React from 'react';
import { useQuery } from '@tanstack/react-query';

// 2. Internal types
import type { Player, PlayerStats } from '@/types';

// 3. Internal hooks
import { useBootstrapData } from '@/hooks/useBootstrapData';

// 4. Internal components
import { StatDisplay } from '@/components/basic-elements/StatDisplay';

// 5. Internal utilities
import { formatPrice } from '@/utils/formatting';

// 6. Styles (if any)
import './PlayerCard.css';
```

---

## Comments and Documentation

### JSDoc for Public APIs

```typescript
/**
 * Calculate rolling average for player performance over a window of games
 *
 * @param history - Array of player game history with fantasy points
 * @param window - Number of games to include in rolling average (default: 5)
 * @returns Rolling average data with trend direction
 *
 * @example
 * ```typescript
 * const history = player.history;
 * const avg5Game = calculateRollingAverage(history, 5);
 * console.log(avg5Game.average); // 32.4
 * console.log(avg5Game.trend);   // 'up'
 * ```
 */
export function calculateRollingAverage(
  history: PlayerHistory[],
  window: number = 5
): RollingAverageData {
  // Implementation
}
```

### Inline Comments for Complex Logic

```typescript
// ✅ GOOD - Explain WHY, not WHAT
function analyzeInjuryPattern(history: PlayerHistory[]): InjuryPattern {
  const dnpGames = history
    .map((h, i) => ({ index: i, minutes: h.minutes }))
    .filter(h => h.minutes === 0);

  // Consider pattern "chronic" if player missed >30% of games
  // This threshold balances injury-prone vs load management
  if (dnpGames.length / history.length > 0.3) {
    return { type: 'chronic', dnpGames, consecutiveStreak: 0 };
  }

  // Rest of logic
}

// ❌ BAD - Stating the obvious
function analyzeInjuryPattern(history: PlayerHistory[]): InjuryPattern {
  // Filter history to get DNP games
  const dnpGames = history.filter(h => h.minutes === 0);

  // Check if length is greater than 30%
  if (dnpGames.length / history.length > 0.3) {
    // Return chronic
    return { type: 'chronic' };
  }
}
```

### TODO Comments

```typescript
// TODO(username): Description of what needs to be done
// TODO(dima): Add support for multi-season analysis

// TODO: Brief description for simpler tasks
// TODO: Cache this calculation for better performance
```

---

## Error Handling

### Never Silence Errors

```typescript
// ❌ BAD - Silent failure
try {
  await fetchData();
} catch (error) {
  // Nothing
}

// ✅ GOOD - Log and handle
try {
  await fetchData();
} catch (error) {
  logger.error('Failed to fetch data', error);
  throw error; // Re-throw if can't handle
}

// ✅ GOOD - Handle gracefully
try {
  await fetchData();
} catch (error) {
  logger.error('Failed to fetch data', error);
  return fallbackData; // Return fallback if appropriate
}
```

---

## Related Documentation
- [Testing Guidelines](./testing-guidelines.md) - Testing standards
- [Component Design](./component-design.md) - Frontend standards
- [Service Patterns](./service-patterns.md) - Backend standards
