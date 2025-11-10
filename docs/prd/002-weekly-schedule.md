# Weekly Schedule Feature

## What is this?

The Weekly Schedule shows you when each player on your fantasy roster has games coming up. It's organized like a calendar grid where you can see at a glance who's playing, who they're facing, and when.

**Status:** ✅ Fully Implemented (with Week Navigation and Historical Points)
**Last Updated:** November 10, 2025

---

## Why we built it

As a fantasy manager, you need to know which players have games this week so you can set your lineup. This feature gives you a quick visual overview of your entire roster's schedule, making it easy to spot players with multiple games or identify gaps in your lineup.

---

## How it works

### What you see

The schedule displays as a table with:
- **Your players** listed down the left side
- **7 days of the week** across the top (GW4.1, GW4.2, etc.)
- **Game matchups** in each cell showing opponent and time
- **Color-coded sections** separating Forwards (Front Court) and Guards (Back Court)

### Which week shows up

The app automatically displays the game week containing your next upcoming game. So if:
- Your current week still has games left → Shows current week
- Your current week is done but next week starts tomorrow → Shows next week
- Next game is Day 1 of Week 5 → Shows Week 5

This way you're always looking at the most relevant schedule.

### Week navigation

You can navigate between different game weeks using the Previous and Next buttons:
- **Previous button** - View earlier game weeks to see historical performance
- **Next button** - View future game weeks to plan ahead
- **Current week indicator** - Shows which game week you're viewing (e.g., "GW 3")
- Buttons are automatically disabled when you've reached the first or last available week

### Historical points display

For completed games, the schedule displays the fantasy points your players scored:
- **Points are shown in green** - Easy to identify finished games (e.g., "62 pts", "39 pts")
- **Green background** - Completed games have a subtle green tint
- **Upcoming games show time** - Future games still display kickoff time
- **Points are normalized** - API returns points × 10, we divide by 10 for display

---

## Visual Design

### The Layout

```
┌──────────────────────────────────────────────────────────┐
│ Game Week Schedule      [← Previous] GW 4 [Next →]      │
├─────────┬───────┬───────┬───────┬───────┬───────┬───────┤
│ Player  │ GW4.1 │ GW4.2 │ GW4.3 │ GW4.4 │ GW4.5 │ ... │
│         │Nov 11 │Nov 12 │Nov 13 │Nov 14 │Nov 15 │ ... │
├─────────┴───────┴───────┴───────┴───────┴───────┴───────┤
│ ▌FRONT COURT (Forwards)                                  │
├▌────────┬───────┬───────┬───────┬───────┬───────┬───────┤
│▌D. Queen│ @PHX  │   -   │ vsCHI │   -   │ @LAL  │ ... │
│▌NOP • F │ 7:30  │       │ 8:00  │       │ 10:00 │ ... │
├▌────────┼───────┼───────┼───────┼───────┼───────┼───────┤
│▌More players...                                          │
├─────────┴───────┴───────┴───────┴───────┴───────┴───────┤
│ ▌BACK COURT (Guards)                                     │
├▌────────┬───────┬───────┬───────┬───────┬───────┬───────┤
│▌A. Thompson│@DET│  -   │ vsCHI │   -   │ @PHI  │ ... │
│▌DET • G    │7:00│      │ 7:30  │       │ 7:00  │ ... │
└────────────┴───────┴───────┴───────┴───────┴───────┴────┘

For past weeks (GW 3 and earlier):
┌──────────────────────────────────────────────────────────┐
│ Game Week Schedule      [← Previous] GW 3 [Next →]      │
├─────────┬───────┬───────┬───────┬───────┬───────┬───────┤
│▌D. Queen│ @DAL  │ vsLA  │   -   │ vsCHA │   -   │ @SAS │
│▌NOP • F │ 31pts │ 46pts │       │ 0pts  │       │ 40pts│
└─────────┴───────┴───────┴───────┴───────┴───────┴───────┘

Legend:
▌ Red border = Forwards (Front Court)
▌ Blue border = Guards (Back Court)
🟨 Yellow highlight = Next day with games
🟩 Green text = Points scored in finished games
```

### Color scheme

We use NBA-style colors:
- **Red borders** for Forwards (Front Court) - that classic NBA red
- **Blue borders** for Guards (Back Court) - NBA blue
- **Yellow highlight** on the column with your next games
- **Dark gray background** (like watching games at night)
- **White text** for player names and game info

### How to read it

**Player column (left side):**
- Player name in bold
- Team abbreviation and position below (e.g., "NOP • F")

**Game cells:**
- `vs TEAM` = Home game
- `@ TEAM` = Away game
- **Upcoming games:** Time displayed below (e.g., "7:30")
- **Finished games:** Points displayed in green (e.g., "62 pts")
- Blue tint background for upcoming games
- Green tint background for finished games
- Just a dash "-" when no game

**Highlighted column:**
- The next day that has games gets a yellow background
- Helps you focus on what's coming up next

---

## The Details

### Position organization

The table is split into two sections:

1. **FRONT COURT** (shown first)
   - All your Forwards (F)
   - Red left border on every row

2. **BACK COURT** (shown below)
   - All your Guards (G)
   - Blue left border on every row

This matches how NBA fantasy positions work. The app knows which is which because:
- `element_type = 2` means Forward
- `element_type = 1` means Guard

### Game week structure

NBA Fantasy weeks are a bit unique - they don't follow the calendar. Instead:
- Each "Game Week" (like GW4) has 7 sub-weeks
- Each sub-week is called a "Day" (Day 1 through Day 7)
- These days don't match Monday-Sunday
- We display them as GW4.1, GW4.2, etc.

For example, GW4.1 might be a Tuesday, and GW4.7 might be the following Monday.

### Smart week selection

Here's how the app decides which week to show you:

1. Look at all the upcoming events (sub-weeks)
2. Find the first one that:
   - Hasn't finished yet
   - Has a deadline in the future
3. Figure out which Game Week that event belongs to
4. Show all 7 days of that Game Week

**Example scenarios:**
- Today is Monday, GW4.5 hasn't happened yet → Shows GW4 (days 1-7)
- Today is Monday, GW4 is completely done, GW5.1 is tomorrow → Shows GW5 (days 1-7)
- All of GW4 finished except Day 7 which is tonight → Shows GW4 (days 1-7)

### Upcoming game highlight

The yellow column highlight works like this:
1. Start from Day 1 (leftmost column)
2. Check if any player has a game that day
3. If yes, highlight that column
4. If no, move to Day 2 and repeat

This means the first day with any scheduled games gets the yellow treatment, making it easy to see what's coming up next.

### Loading states

**While loading:** Spinning indicator with "Loading weekly schedule..."

**If error:** Red banner explaining what went wrong

**If empty:** Gray box saying "No roster data available"

**Success:** The full table appears

---

## Technical Implementation

### The data flow

1. **Authentication check** - Make sure you're logged in
2. **Fetch your roster** - Get list of players on your team
3. **Get game week info** - Find out which week to show
4. **For each player:**
   - Fetch their fixture list
   - Filter to just the 7 days we care about
   - Map games to the right columns
5. **Render the table** - Display everything

### The files involved

**Frontend:**
- `hooks/useWeeklySchedule.ts` - Does all the data fetching and processing
- `components/WeeklyScheduleTable.tsx` - Renders the visual table
- `App.tsx` - Puts it all together

**Backend:**
- Uses existing proxy endpoints (no changes needed)

### Key data structures

**PlayerSchedule** - One entry per player:
```typescript
{
  playerId: 297,
  playerName: "D. Queen",
  teamName: "NOP",
  position: "F",
  elementType: 2,
  gamesByDay: {
    "21": {
      opponent: Team,
      isHome: false,
      kickoffTime: "...",
      finished: true,
      points: 31  // Divided by 10 from API value
    },
    "22": null,  // No game this day
    "23": {
      opponent: Team,
      isHome: true,
      kickoffTime: "...",
      finished: false,
      points: undefined
    },
    // ... days 24-27
  }
}
```

The key `"21"` is the event ID (each day is a separate event in the API).

**GameWeekEvent** - Info about each day:
```typescript
{
  id: 21,
  name: "Gameweek 4 - Day 1",
  deadline_time: "2025-11-10T23:30:00Z"
}
```

### The algorithm

**Finding the right week:**
```javascript
// 1. Get all events sorted by time
// 2. Find first one that's not finished and is in the future
// 3. Parse its name to get the game week number (e.g., "Gameweek 4" → 4)
// 4. Filter all events to just that game week's 7 days
// 5. Sort them Day 1, Day 2, ..., Day 7
```

**Mapping player fixtures:**
```javascript
// For each player:
// 1. Get their full fixture list from the API
// 2. Get their history list (for finished games with points)
// 3. Create a historyMap: fixture ID → points data
// 4. Keep only fixtures matching our 7 event IDs
// 5. For each fixture, check if it's finished and add points from historyMap
// 6. Process history entries for games that don't appear in fixtures (past weeks)
// 7. Create a map: event ID → game info (with points if finished)
// 8. Fill in nulls for days without games
// 9. Divide points by 10 for display (API returns points × 10)
```

---

## How we got here

### Version 1: Calendar week
Started simple - just show the next 7 calendar days (Mon-Sun). But that didn't match how NBA Fantasy actually works.

### Version 2: Position colors
Added the Front Court / Back Court split with red and blue borders. Also fixed a bug where element_type was backwards (we had Forwards and Guards swapped!). Made sure ALL rows got the border, not just the first one.

### Version 3: Game week structure
Switched from calendar days to the actual NBA Fantasy game week structure (GW4.1, GW4.2, etc.). This required parsing the event names from the API and mapping fixtures by event ID instead of dates.

### Version 4: Smart week selection
Changed the logic so if your current week is done, it automatically jumps to next week. If next week's Day 1 is tomorrow, you see that week. Makes the schedule always show what's relevant.

### Version 5: Week navigation
Added Previous/Next buttons to navigate between game weeks. The selected week state is tracked separately from the auto-detected "current" week. Navigation buttons are disabled at the boundaries (first/last available week). The system maintains a list of all available game weeks for proper navigation.

### Version 6: Historical points display
Integrated player history data to show fantasy points scored in finished games. The implementation combines two data sources:
- **fixtures array** - Contains upcoming games and some recently finished games
- **history array** - Contains all finished games with points scored

Key challenges solved:
- Once games finish, they're removed from fixtures and only exist in history
- Had to process both data sources and merge them by event ID
- API returns points × 10, so we divide by 10 for display
- Added visual indicators: green text and green backgrounds for finished games

---

## What's next

### Ideas for future improvements

**Week navigation enhancements**
- Dropdown to jump to a specific week
- Keyboard shortcuts (left/right arrows)
- "Jump to current week" button when viewing past/future weeks

**Better on mobile**
- Swipeable weeks
- Collapsible sections
- Compact mode

**Enhanced info**
- Click a game to see more details
- Show opponent's defensive rating
- Display projected fantasy points for upcoming games
- Show game-by-game breakdown (quarters/halves) for finished games
- Add week totals (total points per player for the week)

**Filtering and sorting**
- Show only players with games
- Sort by number of games this week
- Search players

**Alerts**
- Highlight great matchups
- Warn about players with few games
- Notify before lineup deadline

**Export**
- Add to your calendar (iCal)
- Print-friendly view
- Share as image

---

## Testing checklist

**Does it work?**
- [x] Right game week displays
- [x] All 7 days show up
- [x] Forwards in Front Court, Guards in Back Court
- [x] Games map to correct days
- [x] Yellow highlight on next game day
- [x] vs/@ indicators correct
- [x] Times in local timezone
- [x] Empty slots show "-"
- [x] Previous/Next buttons work
- [x] Buttons disable at boundaries
- [x] Historical points display for past weeks
- [x] Points are divided by 10 correctly
- [x] Green styling for finished games

**Does it look right?**
- [ ] Red borders on Forwards
- [ ] Blue borders on Guards
- [ ] All rows same height
- [ ] Yellow highlight visible
- [ ] Player column sticks when scrolling
- [ ] Works on phone
- [ ] Colors look good

**Edge cases**
- [ ] Empty roster
- [ ] Current week finished (shows next week)
- [ ] Next game is Day 1 of next week
- [ ] Player with no games
- [ ] Authentication fails

**Performance**
- [ ] Loads in under 2 seconds
- [ ] Scrolls smoothly
- [ ] No console errors

---

## Success metrics

**What we're measuring:**
- How long people spend looking at the schedule
- Whether load times stay under 2 seconds
- Reduction in "when does X play?" support questions

---

## Related docs

- `/docs/steps/004-controller-and-frontend.md` - How we built this
- `/docs/prd/001.basic-user-flow.txt` - Overall app flow
- `/docs/prd/app-architecture.txt` - Tech architecture
