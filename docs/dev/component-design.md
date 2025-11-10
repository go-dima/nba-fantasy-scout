# Component Design Principles

**Version**: 1.0
**Last Updated**: 2025-11-09

---

## Component Hierarchy

Follow **Atomic Design** methodology:

```
Basic Elements (Atoms)
├── Button.tsx          - Reusable button with variants
├── Badge.tsx           - Status/indicator badges
├── Card.tsx            - Container with consistent styling
├── Input.tsx           - Form inputs
├── Avatar.tsx          - Player/team avatars
└── StatDisplay.tsx     - Generic stat label/value display

Complex Elements (Molecules)
├── PlayerAvatar.tsx    - Avatar + Badge (availability indicator)
├── StatCard.tsx        - Card + StatDisplay (formatted stat)
├── TrendIndicator.tsx  - Badge + Icon (🔥❄️➡️)
├── PriceTag.tsx        - Formatted price display
└── FixtureCard.tsx     - Game fixture display

Components (Organisms)
├── RosterTable.tsx     - Full roster with sorting
├── PlayerAnalysisCard.tsx - Detailed player breakdown
├── SearchFilters.tsx   - Advanced filtering UI
└── ComparisonView.tsx  - Side-by-side player comparison
```

---

## Reusability First

**Always create generic components first, then use them**

### ❌ BAD - Specific Implementations

```typescript
function PlayerPointsDisplay({ points }: { points: number }) {
  return <div className="text-xl font-bold">{points} pts</div>;
}

function PlayerPriceDisplay({ price }: { price: number }) {
  return <div className="text-xl font-bold">${price}M</div>;
}

function GamesPlayedDisplay({ games }: { games: number }) {
  return <div className="text-xl font-bold">{games} games</div>;
}
```

### ✅ GOOD - Generic, Reusable Component

```typescript
interface StatDisplayProps {
  label: string;
  value: number | string;
  unit?: string;
  variant?: 'default' | 'large' | 'compact';
  trend?: 'up' | 'down' | 'neutral';
}

export function StatDisplay({
  label,
  value,
  unit,
  variant = 'default',
  trend
}: StatDisplayProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm text-gray-500">{label}</span>
      <div className="flex items-baseline gap-1">
        <span className={cn(
          'font-bold',
          variant === 'large' && 'text-2xl',
          variant === 'default' && 'text-lg',
          variant === 'compact' && 'text-base'
        )}>
          {value}
        </span>
        {unit && <span className="text-sm text-gray-400">{unit}</span>}
        {trend && <TrendIcon trend={trend} />}
      </div>
    </div>
  );
}

// Usage - Same component, different data
<StatDisplay label="Total Points" value={2741} unit="pts" />
<StatDisplay label="Price" value={14.6} unit="$M" />
<StatDisplay label="PPG" value={32.4} unit="pts/g" trend="up" />
<StatDisplay label="Games Played" value={18} />
```

---

## Component Guidelines

### 1. Props Interface

**Always define TypeScript interface**

```typescript
// ✅ GOOD - Explicit interface
interface PlayerCardProps {
  player: Player;
  variant?: 'compact' | 'detailed';
  showStats?: boolean;
  onSelect?: (player: Player) => void;
  loading?: boolean;
}

export function PlayerCard({
  player,
  variant = 'compact',
  showStats = true,
  onSelect,
  loading = false
}: PlayerCardProps) {
  // Implementation
}

// ❌ BAD - Inline types
export function PlayerCard({
  player,
  variant,
  showStats,
  onSelect
}: {
  player: Player;
  variant?: string;
  showStats?: boolean;
  onSelect?: (player: Player) => void;
}) {
  // Implementation
}
```

### 2. Default Props

**Provide sensible defaults**

```typescript
interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
}

export function Button({
  children,
  variant = 'primary',      // Default to primary
  size = 'md',              // Default to medium
  disabled = false,         // Default to enabled
  loading = false,          // Default to not loading
  onClick
}: ButtonProps) {
  return (
    <button
      className={cn(
        'rounded-lg font-medium transition-colors',
        variant === 'primary' && 'bg-blue-600 text-white hover:bg-blue-700',
        variant === 'secondary' && 'bg-gray-200 text-gray-900 hover:bg-gray-300',
        variant === 'outline' && 'border-2 border-gray-300 hover:border-gray-400',
        size === 'sm' && 'px-3 py-1 text-sm',
        size === 'md' && 'px-4 py-2 text-base',
        size === 'lg' && 'px-6 py-3 text-lg',
        (disabled || loading) && 'opacity-50 cursor-not-allowed'
      )}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? <Spinner /> : children}
    </button>
  );
}
```

### 3. Loading States

**Show skeletons during data fetch**

```typescript
interface PlayerCardProps {
  player?: Player;
  loading?: boolean;
}

export function PlayerCard({ player, loading = false }: PlayerCardProps) {
  if (loading || !player) {
    return <PlayerCardSkeleton />;
  }

  return (
    <Card>
      <PlayerAvatar player={player} />
      <StatDisplay label="Points" value={player.total_points} />
      {/* Rest of component */}
    </Card>
  );
}

function PlayerCardSkeleton() {
  return (
    <Card>
      <div className="flex gap-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-6 w-24" />
        </div>
      </div>
    </Card>
  );
}
```

### 4. Error Boundaries

**Wrap components that fetch data**

```typescript
import { ErrorBoundary } from 'react-error-boundary';

function RosterView() {
  return (
    <ErrorBoundary
      fallback={<ErrorFallback />}
      onError={(error, errorInfo) => {
        logger.error('Roster view error', error, errorInfo);
      }}
    >
      <RosterTable />
    </ErrorBoundary>
  );
}

function ErrorFallback() {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
      <p className="text-gray-600 mb-4">Unable to load roster data</p>
      <Button onClick={() => window.location.reload()}>
        Reload Page
      </Button>
    </div>
  );
}
```

### 5. Accessibility

**ARIA labels, keyboard navigation**

```typescript
export function PlayerCard({ player, onSelect }: PlayerCardProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect?.(player);
    }
  };

  return (
    <Card
      onClick={() => onSelect?.(player)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`View ${player.web_name} details`}
      className="cursor-pointer focus:ring-2 focus:ring-blue-500"
    >
      <PlayerAvatar player={player} />
      <h3>{player.web_name}</h3>
      {/* Rest of component */}
    </Card>
  );
}
```

---

## Component Composition

### Build Complex from Simple

```typescript
// 1. Basic Element (Atom)
export function Badge({ children, variant }: BadgeProps) {
  return (
    <span className={cn('px-2 py-1 rounded text-sm', variantStyles[variant])}>
      {children}
    </span>
  );
}

// 2. Complex Element (Molecule) - Uses Badge
export function AvailabilityBadge({ percentage }: { percentage: number }) {
  const variant = percentage >= 90 ? 'success' :
                  percentage >= 75 ? 'warning' :
                  'danger';

  const icon = percentage >= 90 ? '✅' :
               percentage >= 75 ? '🟡' :
               '❌';

  return (
    <Badge variant={variant}>
      {icon} {percentage}% Available
    </Badge>
  );
}

// 3. Component (Organism) - Uses AvailabilityBadge + other elements
export function PlayerCard({ player }: PlayerCardProps) {
  return (
    <Card>
      <PlayerAvatar player={player} />
      <div>
        <h3>{player.web_name}</h3>
        <AvailabilityBadge percentage={player.availability_percent} />
      </div>
      <StatDisplay label="Points" value={player.total_points} />
      <TrendIndicator trend={player.momentum} />
    </Card>
  );
}
```

---

## Match NBA Fantasy Design

### Visual Consistency

**Colors**
```typescript
// Use NBA brand colors
const colors = {
  primary: '#1D428A',      // NBA Blue
  secondary: '#C8102E',    // NBA Red
  background: '#000000',   // Black
  surface: '#1A1A1A',      // Dark gray
  text: '#FFFFFF',         // White
  textSecondary: '#A0A0A0', // Light gray
};
```

**Typography**
```css
/* Sofia Sans Extra Condensed for headings */
.heading {
  font-family: 'Sofia Sans Extra Condensed', sans-serif;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

/* Roboto for body text */
.body {
  font-family: 'Roboto', sans-serif;
  font-weight: 400;
}
```

**Layout**
```typescript
// Mirror NBA Fantasy navigation
<nav className="flex items-center gap-6 px-4 py-2 bg-black border-b border-gray-800">
  <NavLink to="/">Home</NavLink>
  <NavLink to="/my-team">Edit line-up</NavLink>
  <NavLink to="/points">Points</NavLink>
  <NavLink to="/transactions">Transactions</NavLink>
  <NavLink to="/leagues">Leagues</NavLink>
  <NavLink to="/statistics">Statistics</NavLink>
</nav>
```

**Spacing**
```typescript
// Consistent spacing scale (4px base)
const spacing = {
  xs: '0.25rem',   // 4px
  sm: '0.5rem',    // 8px
  md: '1rem',      // 16px
  lg: '1.5rem',    // 24px
  xl: '2rem',      // 32px
  '2xl': '3rem',   // 48px
};
```

---

## Performance Optimization

### Memoization

```typescript
import { memo, useMemo } from 'react';

// Memoize expensive components
export const PlayerCard = memo(function PlayerCard({ player }: PlayerCardProps) {
  // Component implementation
}, (prevProps, nextProps) => {
  // Custom comparison
  return prevProps.player.id === nextProps.player.id &&
         prevProps.player.total_points === nextProps.player.total_points;
});

// Memoize expensive calculations
function PlayerAnalysis({ player }: { player: Player }) {
  const trends = useMemo(() => {
    return calculateTrends(player.history);
  }, [player.history]);

  return <TrendsDisplay trends={trends} />;
}
```

### Virtualization for Large Lists

```typescript
import { useVirtualizer } from '@tanstack/react-virtual';

function PlayerList({ players }: { players: Player[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: players.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80, // Row height
  });

  return (
    <div ref={parentRef} className="h-screen overflow-auto">
      <div style={{ height: `${virtualizer.getTotalSize()}px` }}>
        {virtualizer.getVirtualItems().map(virtualRow => (
          <div
            key={virtualRow.index}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualRow.size}px`,
              transform: `translateY(${virtualRow.start}px)`,
            }}
          >
            <PlayerCard player={players[virtualRow.index]} />
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## Component Testing

### Example Component Tests

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { PlayerCard } from './PlayerCard';
import { mockPlayer } from '@/tests/__fixtures__/players';

describe('PlayerCard', () => {
  it('renders player information', () => {
    render(<PlayerCard player={mockPlayer} />);

    expect(screen.getByText(mockPlayer.web_name)).toBeInTheDocument();
    expect(screen.getByText(`${mockPlayer.total_points} pts`)).toBeInTheDocument();
  });

  it('calls onSelect when clicked', () => {
    const handleSelect = jest.fn();
    render(<PlayerCard player={mockPlayer} onSelect={handleSelect} />);

    fireEvent.click(screen.getByRole('button'));
    expect(handleSelect).toHaveBeenCalledWith(mockPlayer);
  });

  it('shows loading skeleton when loading', () => {
    render(<PlayerCard loading />);

    expect(screen.queryByText(mockPlayer.web_name)).not.toBeInTheDocument();
    expect(screen.getByTestId('skeleton')).toBeInTheDocument();
  });

  it('is accessible via keyboard', () => {
    const handleSelect = jest.fn();
    render(<PlayerCard player={mockPlayer} onSelect={handleSelect} />);

    const card = screen.getByRole('button');
    fireEvent.keyDown(card, { key: 'Enter' });
    expect(handleSelect).toHaveBeenCalledWith(mockPlayer);
  });
});
```

---

## Related Documentation
- [Storybook Guidelines](./storybook-guidelines.md) - Component story standards
- [Code Standards](./code-standards.md) - General coding standards
- [Testing Guidelines](./testing-guidelines.md) - Testing standards
