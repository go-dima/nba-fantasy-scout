# Architecture Overview

**Version**: 1.0
**Last Updated**: 2025-11-09

---

## Three-Layer Architecture

```
┌─────────────────────────────────────────────┐
│           Frontend (React + TS)             │
│  - Match NBA Fantasy design aesthetic      │
│  - Component hierarchy: atoms → organisms   │
│  - React Query for server state            │
└─────────────────────────────────────────────┘
                     ↕
┌─────────────────────────────────────────────┐
│      Core Logic Services (Express + TS)     │
│  - Authentication (Puppeteer)              │
│  - NBA API Client (authenticated)          │
│  - Calculation Services (analytics)        │
│  - Cache Service (in-memory)               │
└─────────────────────────────────────────────┘
                     ↕
┌─────────────────────────────────────────────┐
│          Docker Deployment                  │
│  - Single container exposing UI            │
│  - Environment variables via .env          │
└─────────────────────────────────────────────┘
```

---

## Design Principles

### 1. Separation of Concerns
- **Frontend**: Handles UI, user interactions, presentation logic
- **Backend**: Handles business logic, data transformation, API integration
- **Docker**: Deployment infrastructure, environment configuration

### 2. Single Responsibility
Each service/component does ONE thing well:
- `AuthService` → Only authentication
- `RosterService` → Only roster data
- `TrendsCalculation` → Only trend calculations
- `PlayerCard` → Only player display

### 3. Reusability
Build generic components first, then compose:
- Create `StatDisplay` (generic)
- Use it for points, price, games, etc.
- Don't create `PointsDisplay`, `PriceDisplay`, etc.

### 4. Type Safety
- TypeScript strict mode throughout
- No `any` types allowed
- Interfaces for all data structures
- Exported types alongside implementations

### 5. Testability
- Pure functions for calculations
- Dependency injection for services
- Mockable interfaces
- Isolated components

---

## Layer Responsibilities

### Frontend Layer

**What it does**:
- Render UI components
- Handle user interactions
- Manage client-side state
- Display data from backend
- Visual feedback (loading, errors)

**What it does NOT do**:
- ❌ Business logic calculations
- ❌ Direct NBA API calls
- ❌ Authentication (delegates to backend)
- ❌ Data transformation (delegates to backend)

### Backend Layer

**What it does**:
- Authenticate with NBA Fantasy
- Fetch data from NBA API
- Transform and enrich data
- Calculate analytics (trends, consistency, etc.)
- Cache responses
- Handle errors and retries

**What it does NOT do**:
- ❌ Render HTML/JSX
- ❌ Manage UI state
- ❌ Store user data permanently (credentials only in .env)

### Docker Layer

**What it does**:
- Package application
- Manage runtime environment
- Expose services
- Configure networking

---

## Data Flow

### Roster View Example

```
User clicks "View Roster"
         ↓
Frontend: useUserRoster() hook
         ↓
GET /api/user/roster
         ↓
Backend: RosterController
         ↓
Backend: RosterService
    ├─→ Check cache
    ├─→ If miss: NBAApiClient.get('/my-team/{id}/')
    ├─→ Transform data
    └─→ Calculate stats
         ↓
Backend: Return enhanced roster
         ↓
Frontend: React Query caches
         ↓
Frontend: RosterTable renders
```

### Player Analysis Example

```
User searches "Holmgren"
         ↓
Frontend: usePlayerSearch() hook
         ↓
GET /api/players/search?q=Holmgren
         ↓
Backend: PlayerController
         ↓
Backend: PlayerService
    ├─→ Get from cached bootstrap data
    └─→ Filter by name
         ↓
User clicks on player
         ↓
Frontend: useEnhancedPlayerStats(id)
         ↓
GET /api/players/{id}/enhanced
         ↓
Backend: PlayerAnalysisService
    ├─→ Fetch player summary
    ├─→ Calculate trends
    ├─→ Calculate consistency
    ├─→ Analyze injury patterns
    ├─→ Analyze minutes
    ├─→ Calculate value metrics
    └─→ Generate visual indicators
         ↓
Frontend: PlayerAnalysisCard renders
```

---

## Technology Stack

### Frontend
- **Framework**: React 18
- **Language**: TypeScript (strict mode)
- **Build Tool**: Vite
- **State Management**:
  - React Query (server state)
  - React Context (UI state)
- **Styling**: Tailwind CSS + shadcn/ui
- **Charts**: Recharts
- **Component Development**: Storybook

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express
- **Language**: TypeScript (strict mode)
- **Authentication**: Puppeteer
- **HTTP Client**: Axios
- **Cache**: In-memory (Node)
- **Testing**: Jest

### Deployment
- **Container**: Docker
- **Orchestration**: docker-compose
- **Environment**: .env files

---

## Scalability Considerations

### Current Architecture (MVP)
- In-memory cache (single instance)
- No database (fetch live from NBA API)
- Session cookies in memory

### Future Enhancements (if needed)
- Redis for distributed cache
- PostgreSQL for historical data
- Horizontal scaling with load balancer
- WebSocket for real-time updates

---

## Related Documentation
- [Project Structure](./project-structure.md) - Detailed file organization
- [Component Design](./component-design.md) - Frontend architecture
- [Service Patterns](./service-patterns.md) - Backend architecture
