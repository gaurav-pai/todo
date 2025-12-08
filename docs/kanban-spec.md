# Kanban Board View - Feature Spec

## Summary

Add a Kanban board view as an alternative way to visualize and manage tasks. Users can toggle between the current list view and the new board view via a button in the header.

---

## Core Features

### 1. View Toggle
- Add a **view switcher** in the header (next to the title)
- Two options: **List View** (current) | **Board View** (new)
- Smooth transition when switching views
- Remember last selected view in session

### 2. Default Columns
The board comes with 3 pre-defined columns:

| Column | Purpose |
|--------|---------|
| **To Do** | New/pending tasks |
| **In Progress** | Tasks being worked on |
| **Done** | Completed tasks |

### 3. Drag & Drop
- Drag tasks between columns to change status
- Drag tasks within a column to reorder
- Visual feedback during drag (card lifts, drop zone highlights)

### 4. Task Cards
Each card displays:
- Task text
- Delete button (on hover)
- Visual indicator for completion state

### 5. Add Tasks
- "Add task" button at bottom of each column
- Or use existing input (adds to "To Do" column by default)

---

## Integration Points

### Header Changes
```
┌─────────────────────────────────────────────────┐
│         Today's Tasks                           │
│     Stay focused, get things done               │
│                                                 │
│         [ ☰ List ]  [ ▦ Board ]  ← NEW          │
└─────────────────────────────────────────────────┘
```

### Data Model Update
Extend the existing task object:

```javascript
{
  id: "abc123",
  text: "Complete the report",
  completed: false,
  status: "todo"  // NEW: "todo" | "inProgress" | "done"
}
```

### Mapping Logic
- `status: "todo"` → To Do column
- `status: "inProgress"` → In Progress column  
- `status: "done"` → Done column
- When task moves to "Done" → auto-set `completed: true`
- Moving out of "Done" → set `completed: false`

---

## UI Layout (Board View)

```
┌──────────────────────────────────────────────────────────────────┐
│  [+ Add task input]                                              │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│   TO DO (3)         IN PROGRESS (1)       DONE (2)               │
│  ┌──────────┐      ┌──────────┐         ┌──────────┐             │
│  │ Task 1   │      │ Task 4   │         │ Task 5 ✓ │             │
│  └──────────┘      └──────────┘         └──────────┘             │
│  ┌──────────┐                           ┌──────────┐             │
│  │ Task 2   │                           │ Task 6 ✓ │             │
│  └──────────┘                           └──────────┘             │
│  ┌──────────┐                                                    │
│  │ Task 3   │                                                    │
│  └──────────┘                                                    │
│                                                                  │
│  [+ Add]           [+ Add]              [+ Add]                  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## Styling Notes

- Columns have subtle background differentiation
- Cards match existing task item styling
- "Done" column cards are muted/faded
- Horizontal scroll on mobile if needed
- Column headers show task count

---

## Implementation Approach

### New Files
- `kanban.js` - Board rendering and drag/drop logic
- `kanban.css` - Board-specific styles

### Modified Files
- `index.html` - Add view toggle buttons, board container
- `app.js` - Add view state, update task model with status field
- `styles.css` - View toggle button styles

### No External Dependencies
Use native HTML5 Drag and Drop API (no libraries needed)

---

## Out of Scope (v1)

- Custom columns (add/rename/delete)
- Column color customization
- Task labels/tags
- Due dates
- Column limits (WIP limits)
- Persistence across refresh

---

## Open Questions

1. Should clearing completed tasks clear the entire "Done" column?
2. Column order: fixed or draggable?

