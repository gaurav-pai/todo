# Drag-and-Drop Testing Guide

## Manual Testing Steps

### 1. Basic Functionality Tests

#### Test 1.1: Open the Application
1. Open `index.html` in a web browser
2. **Expected**: Kanban board should be visible with three columns: "To Do", "In Progress", and "Done"
3. **Expected**: Sample tasks should be distributed across columns

#### Test 1.2: Verify Initial State
1. Check that tasks are in the correct columns based on their status
2. **Expected**: "Welcome to your todo list!" should be in the "Done" column
3. **Expected**: Other sample tasks should be in the "To Do" column

### 2. Drag-and-Drop Tests

#### Test 2.1: Drag a Card
1. Click and hold on a task card in the "To Do" column
2. **Expected**: Cursor changes to "grabbing"
3. **Expected**: Card becomes semi-transparent (opacity: 0.5)
4. **Expected**: Card rotates slightly (3 degrees)

#### Test 2.2: Drag Over a Column
1. While dragging a card, move it over the "In Progress" column
2. **Expected**: "In Progress" column gets highlighted with accent color
3. **Expected**: Column has a glow effect

#### Test 2.3: Drop in New Column
1. Release the mouse button while over the "In Progress" column
2. **Expected**: Card appears in the "In Progress" column
3. **Expected**: Card disappears from the "To Do" column
4. **Expected**: Column counts update correctly
5. **Expected**: No re-render if dropped in the same column

#### Test 2.4: Move to Done Column
1. Drag a card to the "Done" column
2. **Expected**: Card appears in "Done" column with faded style
3. **Expected**: Task text has strikethrough
4. **Expected**: Task's `completed` property is set to `true`

#### Test 2.5: Move Out of Done Column
1. Drag a card from "Done" back to "To Do"
2. **Expected**: Strikethrough is removed
3. **Expected**: Card returns to normal opacity
4. **Expected**: Task's `completed` property is set to `false`

### 3. Visual Feedback Tests

#### Test 3.1: Hover Effects
1. Hover over a task card
2. **Expected**: Card lifts up slightly (translateY(-2px))
3. **Expected**: Border color changes to accent color
4. **Expected**: Delete button becomes visible

#### Test 3.2: Drag Leave
1. Drag a card over a column, then drag it away
2. **Expected**: Highlight is removed when card leaves the column

### 4. Status/Completed Synchronization Tests

#### Test 4.1: Status to Completed Sync
1. Move a task to "Done" column
2. Open browser console and check the task object
3. **Expected**: Both `status: 'done'` and `completed: true`

#### Test 4.2: Completed to Status Sync
1. Move a task from "Done" to "In Progress"
2. Check the task object in console
3. **Expected**: `status: 'inProgress'` and `completed: false`

### 5. Edge Cases

#### Test 5.1: Drop in Same Column
1. Drag a card within its current column
2. Drop it back
3. **Expected**: No state change or re-render occurs

#### Test 5.2: Multiple Rapid Moves
1. Quickly drag and drop multiple cards between columns
2. **Expected**: All moves are tracked correctly
3. **Expected**: No visual glitches or state corruption

#### Test 5.3: Delete from Kanban
1. Hover over a card and click the delete button
2. **Expected**: Card slides out with animation
3. **Expected**: Task is removed from array
4. **Expected**: Column count updates

### 6. Integration Tests

#### Test 6.1: Add New Task
1. Type a new task in the input field
2. Press Enter or click Add button
3. **Expected**: New task appears in "To Do" column
4. **Expected**: Task has `status: 'todo'`

#### Test 6.2: Clear Completed
1. Have some tasks in the "Done" column
2. Click "Clear completed" button
3. **Expected**: All tasks in "Done" column are removed
4. **Expected**: Kanban board updates

### 7. Responsive Tests

#### Test 7.1: Mobile View
1. Resize browser window to mobile size (< 600px)
2. **Expected**: Delete buttons are always visible (not just on hover)
3. **Expected**: Columns stack vertically on narrow screens (< 900px)

## Automated Tests

Run the automated test suite by opening `test-drag-drop.html` in a browser.

### Test Cases Covered:
- ✓ Tasks array exists
- ✓ Sample tasks have status property
- ✓ Kanban board rendered with cards
- ✓ Cards have draggable attribute
- ✓ Columns exist
- ✓ Tasks distributed across columns
- ✓ Tasks in Done column are marked as completed
- ✓ Column counts are displayed

## Console Testing

Open browser console and test programmatically:

```javascript
// Check task structure
console.log(tasks);

// Verify status distribution
console.log('Todo:', tasks.filter(t => t.status === 'todo').length);
console.log('In Progress:', tasks.filter(t => t.status === 'inProgress').length);
console.log('Done:', tasks.filter(t => t.status === 'done').length);

// Test drag-and-drop by updating status directly
const firstTask = tasks[0];
firstTask.status = 'done';
firstTask.completed = true;
renderKanbanBoard();
```

## Known Limitations (As Per Spec)

1. **Re-ordering within a column**: Not implemented (out of scope)
2. **Persistence**: Tasks reset on page refresh (no localStorage)
3. **Custom columns**: Only three fixed columns (Todo, In Progress, Done)

## Browser Compatibility

Tested on:
- Chrome/Edge (Chromium-based browsers)
- Firefox
- Safari

Uses native HTML5 Drag and Drop API, supported in all modern browsers.
