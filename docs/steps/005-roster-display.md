# Step 005: Roster Display - DEPRECATED

**Status**: This step has been superseded by Step 004 (Weekly Schedule Display)

---

## Notice

The original Step 005 planned a roster display with player cards showing calculated statistics. However, the implementation approach has changed to prioritize a **weekly schedule table view** instead.

### What Changed

**Original Plan (Step 005)**:
- Individual player cards in a grid layout
- Focus on calculated statistics (PPG, True Value, Form, Consistency)
- Captain/Vice-captain badges
- Starter vs bench separation

**New Approach (Step 004 - Weekly Schedule Display)**:
- Simple table layout with players as rows
- 7-day columns showing which games each player has
- Home/away indicators (vs/@)
- Game times for easy planning
- Focus on schedule rather than historical statistics

---

## Why the Change?

The weekly schedule view provides more immediate value for fantasy basketball managers:
1. **Quick decision making**: See at a glance which players have games each day
2. **Better planning**: Know when to set lineups throughout the week
3. **Simpler implementation**: Single table component vs multiple player cards
4. **Cleaner UI**: Easier to scan and compare across the roster

---

## What to Use Instead

Follow **Step 004: Weekly Schedule Display** which includes:
- `WeeklyScheduleTable` component
- `useWeeklySchedule` hook for data fetching
- Integration with existing authentication
- Complete table view implementation

---

## Future Enhancements

The calculated statistics from Step 003 can still be integrated in future versions:
- Add a toggle to switch between schedule view and stats view
- Show stats in expandable rows
- Add a detailed player modal with both schedule and stats
- Create a separate "Player Statistics" page

---

## Implementation Path

Current recommended order:
1. ✅ Step 001: App Skeleton
2. ✅ Step 002: Client and Auth
3. ✅ Step 003: Calculation Utilities
4. ✅ **Step 004: Weekly Schedule Display** (implements roster table view)
5. ~~Step 005: Roster Display~~ (deprecated - use Step 004 instead)

---

For the latest implementation guide, refer to [Step 004: Weekly Schedule Display](./004-controller-and-frontend.md).
