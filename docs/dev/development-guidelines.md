# Development Guidelines - NBA Fantasy Scout

**Version**: 2.0
**Last Updated**: 2025-11-09
**Status**: Index Document - See Individual Guidelines Below

---

## 📋 Overview

This document serves as an index to comprehensive development guidelines for the NBA Fantasy Scout project. Guidelines have been split into focused documents for easier reference and maintenance.

---

## 📚 Guideline Documents

### 1. [Architecture Overview](./architecture.md)
**What**: System design, layers, data flow
**When to Read**: Starting project, making architectural decisions

Topics covered:
- Three-layer architecture (Frontend, Backend, Docker)
- Design principles (Separation of Concerns, Single Responsibility, etc.)
- Technology stack rationale
- Data flow examples
- Scalability considerations

### 2. [Code Standards](./code-standards.md)
**What**: TypeScript, ESLint, Prettier, conventions
**When to Read**: Before writing any code

Topics covered:
- TypeScript strict mode configuration
- ESLint and Prettier rules
- Pre-commit hooks setup
- Environment variables management
- Naming conventions
- Code organization patterns
- Comments and documentation standards

### 3. [Component Design](./component-design.md)
**What**: Frontend component architecture
**When to Read**: Before building React components

Topics covered:
- Atomic design hierarchy (atoms → molecules → organisms)
- Reusability patterns
- Props interfaces and defaults
- Loading states and error boundaries
- Accessibility (ARIA, keyboard navigation)
- Performance optimization (memoization, virtualization)
- Matching NBA Fantasy design aesthetic

### 4. [Service Patterns](./service-patterns.md)
**What**: Backend service architecture
**When to Read**: Before building backend services

Topics covered:
- Single Responsibility Principle
- Dependency injection patterns
- Error handling strategies
- Custom error types
- Structured logging
- Caching strategies
- API client patterns
- Service testing approaches

### 5. [Testing Guidelines](./testing-guidelines.md)
**What**: Testing standards and approaches
**When to Read**: Before writing tests (ideally before implementation)

Topics covered:
- Unit testing with Jest
- Integration testing approaches
- Component testing with React Testing Library
- Storybook story requirements
- Test fixtures and mocks
- Coverage requirements (80%+ overall, 100% for calculations)
- Running tests and viewing coverage

### 6. [README](./README.md)
**What**: Quick start guide and index
**When to Read**: First thing for new developers

Topics covered:
- Quick start for new developers
- Definition of Done checklist
- Contributing workflow
- Common issues and solutions
- Best practices summary

---

## 🚀 Quick Reference

### For New Features

1. **Read**: [Architecture](./architecture.md) + relevant pattern doc (Component or Service)
2. **Follow**: [Code Standards](./code-standards.md)
3. **Test**: [Testing Guidelines](./testing-guidelines.md)
4. **Check**: [README - Definition of Done](./README.md#definition-of-done)

### For Bug Fixes

1. **Write test** that reproduces bug ([Testing Guidelines](./testing-guidelines.md))
2. **Fix** following [Code Standards](./code-standards.md)
3. **Verify** test now passes

### For Code Review

1. Check against [Code Standards](./code-standards.md)
2. Verify [Testing Guidelines](./testing-guidelines.md) followed
3. Ensure [Definition of Done](./README.md#definition-of-done) met

---

## 📂 Document Organization

```
docs/dev/
├── README.md                      # Quick start & index
├── development-guidelines.md      # This file (index)
├── architecture.md                # System design
├── code-standards.md              # TypeScript, ESLint, etc.
├── component-design.md            # Frontend patterns
├── service-patterns.md            # Backend patterns
├── testing-guidelines.md          # Testing standards
├── project-structure.md           # (To be created)
├── development-workflow.md        # (To be created)
└── implementation-guide.txt       # Original guide (reference)
```

---

## ✅ Key Principles

These principles apply across all guidelines:

### 1. **Separation of Concerns**
- Frontend handles UI
- Backend handles business logic
- Each service/component has ONE job

### 2. **Type Safety**
- TypeScript strict mode everywhere
- No `any` types
- Interfaces for all data structures

### 3. **Testability**
- Pure functions for calculations
- Dependency injection for services
- 80%+ code coverage required

### 4. **Reusability**
- Generic components first
- Compose complex from simple
- DRY (Don't Repeat Yourself)

### 5. **Quality**
- ESLint + Prettier enforced
- Pre-commit hooks required
- Code review mandatory
- Tests must pass

---

## 🎯 Definition of Done

Before considering ANY feature complete, ALL must be true:

### Code Quality ✅
- [ ] TypeScript strict mode (no `any`)
- [ ] ESLint passes (zero warnings)
- [ ] Prettier applied
- [ ] Pre-commit hooks pass
- [ ] No `console.log` statements

### Testing ✅
- [ ] Pure logic: unit tests (>80% coverage)
- [ ] All tests pass
- [ ] Components: Storybook stories
- [ ] Edge cases tested

### Documentation ✅
- [ ] JSDoc for public functions
- [ ] Types exported
- [ ] `.env.example` updated
- [ ] Complex logic explained

### Functionality ✅
- [ ] Works as specified
- [ ] Error handling present
- [ ] Loading/empty states handled
- [ ] Responsive design

### Performance ✅
- [ ] No unnecessary re-renders
- [ ] API cached appropriately
- [ ] Bundle size acceptable

### Accessibility ✅
- [ ] Semantic HTML
- [ ] ARIA labels
- [ ] Keyboard navigation
- [ ] Color contrast (WCAG AA)

---

## 🔗 Related Documentation

### Project Documentation
- [Implementation Plan](../implementation-plan.md) - Project roadmap
- [Discovered Endpoints](../discovered-endpoints.md) - NBA Fantasy API
- [Data Models](../data-models.md) - TypeScript interfaces

### Development Guidelines (This Directory)
- [README](./README.md) - Start here for quick reference
- [Architecture](./architecture.md) - System design
- [Code Standards](./code-standards.md) - Coding rules
- [Component Design](./component-design.md) - Frontend patterns
- [Service Patterns](./service-patterns.md) - Backend patterns
- [Testing Guidelines](./testing-guidelines.md) - Testing standards

---

## 📝 Version History

### v2.0 (2025-11-09)
- Split monolithic guideline into focused documents
- Added README as quick start guide
- Improved navigation and organization

### v1.0 (2025-11-09)
- Initial comprehensive guideline document
- Combined all standards in single file

---

**Navigate to specific guideline documents above for detailed information on each topic.**
