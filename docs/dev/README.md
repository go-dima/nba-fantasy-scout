# Development Documentation

**Version**: 1.0
**Last Updated**: 2025-11-09

Welcome to the NBA Fantasy Scout development documentation. This directory contains comprehensive guidelines for building and maintaining the application.

---

## 📚 Documentation Index

### Core Guidelines

1. **[Architecture Overview](./architecture.md)**
   - Three-layer architecture (Frontend, Backend, Docker)
   - Design principles and data flow
   - Technology stack decisions

2. **[Code Standards](./code-standards.md)**
   - TypeScript configuration (strict mode)
   - ESLint and Prettier setup
   - Pre-commit hooks
   - Environment variables
   - Naming conventions

3. **[Component Design](./component-design.md)** (Frontend)
   - Atomic design hierarchy (atoms → molecules → organisms)
   - Reusability patterns
   - Props interfaces and defaults
   - Loading states and error boundaries
   - Accessibility requirements

4. **[Service Patterns](./service-patterns.md)** (Backend)
   - Single responsibility principle
   - Dependency injection
   - Error handling strategies
   - Caching patterns
   - API client implementation

5. **[Testing Guidelines](./testing-guidelines.md)**
   - Unit testing (Jest)
   - Integration testing
   - Component testing (React Testing Library)
   - Storybook stories (required for all components)
   - Test fixtures and mocks

6. **[Project Structure](./project-structure.md)** *(to be created)*
   - Complete directory organization
   - File naming conventions
   - Module boundaries

7. **[Development Workflow](./development-workflow.md)** *(to be created)*
   - Feature development process
   - Local development setup
   - Git workflow and branching
   - Code review checklist

---

## 🚀 Quick Start

### For New Developers

1. **Read First**:
   - [Architecture Overview](./architecture.md) - Understand system design
   - [Code Standards](./code-standards.md) - Learn coding rules

2. **Setup Environment**:
   ```bash
   # Install dependencies
   npm install

   # Copy environment template
   cp .env.example .env
   # Edit .env with your credentials

   # Setup pre-commit hooks
   npx husky install
   ```

3. **Start Development**:
   ```bash
   # Terminal 1: Backend
   cd backend && npm run dev

   # Terminal 2: Frontend
   cd frontend && npm run dev

   # Terminal 3: Storybook
   cd frontend && npm run storybook
   ```

4. **Before Committing**:
   - Run tests: `npm run test`
   - Check coverage: `npm run test:coverage` (must be >80%)
   - Verify pre-commit hooks pass
   - Review [Definition of Done](#definition-of-done)

---

## ✅ Definition of Done

Before considering ANY feature complete:

### Code Quality
- [ ] TypeScript strict mode (no `any` types)
- [ ] ESLint passes (zero warnings)
- [ ] Prettier formatting applied
- [ ] Pre-commit hooks pass
- [ ] No `console.log` statements

### Testing
- [ ] Pure logic has unit tests (>80% coverage)
- [ ] All tests pass
- [ ] React components have Storybook stories
- [ ] Edge cases tested

### Documentation
- [ ] JSDoc comments for public functions
- [ ] Types exported
- [ ] `.env.example` updated if needed
- [ ] Complex logic explained

### Functionality
- [ ] Feature works as specified
- [ ] Error handling implemented
- [ ] Loading/empty states handled
- [ ] Responsive design works

### Performance
- [ ] No unnecessary re-renders
- [ ] API responses cached
- [ ] Bundle size acceptable

### Accessibility
- [ ] Semantic HTML
- [ ] ARIA labels
- [ ] Keyboard navigation
- [ ] Color contrast meets WCAG AA

---

## 📖 Related Documentation

### Project Documentation
- [Implementation Plan](../implementation-plan.md) - High-level roadmap
- [Discovered Endpoints](../discovered-endpoints.md) - NBA Fantasy API
- [Data Models](../data-models.md) - TypeScript interfaces
- [API Reference](../api-endpoints-summary.md) - Quick API guide

### External Resources
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)
- [Storybook Documentation](https://storybook.js.org/docs/react/writing-stories/introduction)
- [Jest Testing Guide](https://jestjs.io/docs/getting-started)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

## 🤝 Contributing

### Workflow

1. **Pick a task** from the implementation plan
2. **Create branch**: `feature/player-consistency-metrics`
3. **Write tests first** (TDD approach)
4. **Implement feature**
5. **Add Storybook story** (for components)
6. **Run tests**: `npm run test`
7. **Commit**: Pre-commit hooks run automatically
8. **Push and create PR**

### Code Review Checklist

- [ ] Follows architecture patterns
- [ ] Adheres to code standards
- [ ] Tests included and passing
- [ ] Storybook story created (if component)
- [ ] No hardcoded values
- [ ] Error handling present
- [ ] Performance considered
- [ ] Accessible

---

## 🐛 Common Issues

### Pre-commit Hook Fails
```bash
# Manually run linting
npm run lint

# Manually format
npm run format

# Check what failed
cat .husky/pre-commit
```

### Tests Failing
```bash
# Run specific test
npm run test -- trends.test.ts

# Update snapshots
npm run test -- -u

# Clear cache
npm run test -- --clearCache
```

### TypeScript Errors
```bash
# Check TypeScript config
cat tsconfig.json

# Restart TypeScript server (VSCode)
Cmd+Shift+P → "TypeScript: Restart TS Server"
```

---

## 💡 Best Practices

### DO ✅
- Create generic components first
- Use dependency injection
- Write tests before implementation
- Cache API responses appropriately
- Handle errors gracefully
- Log important operations
- Use TypeScript strict mode
- Follow naming conventions

### DON'T ❌
- Hardcode credentials or URLs
- Use `any` type
- Create monolithic components
- Skip error handling
- Ignore test failures
- Commit `.env` files
- Mix responsibilities in services
- Forget loading/error states

---

## 📞 Getting Help

### Documentation
1. Check this README first
2. Read specific guideline document
3. Review implementation plan
4. Check API documentation

### Questions
- Architecture questions → See [architecture.md](./architecture.md)
- Code style questions → See [code-standards.md](./code-standards.md)
- Testing questions → See [testing-guidelines.md](./testing-guidelines.md)
- Frontend questions → See [component-design.md](./component-design.md)
- Backend questions → See [service-patterns.md](./service-patterns.md)

---

**Remember**: When in doubt, refer to these guidelines. They are the source of truth for development standards.
