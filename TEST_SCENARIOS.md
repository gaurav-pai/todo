# LocalStorage Persistence - Test Scenarios

## Automated Tests
Open `test-localStorage.html` in a browser and click "Run All Tests" to verify:
- ✓ Save state to localStorage
- ✓ Load state from localStorage
- ✓ Tasks array has correct structure
- ✓ currentView property exists with default value
- ✓ State persists after modification
- ✓ Gracefully handles corrupted data

## Manual Test Scenarios

### Scenario 1: First-Time User (No Saved State)
**Steps:**
1. Open browser DevTools Console
2. Run: `localStorage.removeItem('todoAppState')`
3. Refresh the page

**Expected Result:**
- Application displays sample tasks:
  - "Welcome to your todo list!" (completed)
  - "Click the checkbox to complete a task" (not completed)
  - "Add new tasks using the input above" (not completed)
- State is automatically saved to localStorage

**Verification:**
```javascript
JSON.parse(localStorage.getItem('todoAppState'))
// Should return object with tasks array and currentView: 'list'
```

### Scenario 2: Returning User (Has Saved State)
**Steps:**
1. Add a new task: "Buy groceries"
2. Complete one task by clicking its checkbox
3. Close the browser tab
4. Reopen `index.html`

**Expected Result:**
- All tasks from previous session are displayed
- Task completion states are preserved
- No duplicate sample tasks appear

### Scenario 3: Add Task Persistence
**Steps:**
1. Add task: "Read a book"
2. Check localStorage in DevTools
3. Refresh page

**Expected Result:**
- Task "Read a book" appears immediately in UI
- localStorage is updated after adding task
- Task persists after refresh

**Verification:**
```javascript
const state = JSON.parse(localStorage.getItem('todoAppState'));
console.log(state.tasks.find(t => t.text === 'Read a book'));
// Should return the task object
```

### Scenario 4: Toggle Task Completion
**Steps:**
1. Click checkbox on any task to complete it
2. Check localStorage in DevTools
3. Refresh page

**Expected Result:**
- Task completion state updates in UI
- localStorage reflects the new completion state
- Completion state persists after refresh

### Scenario 5: Delete Task Persistence
**Steps:**
1. Delete a task by clicking the delete button
2. Wait for animation to complete (300ms)
3. Refresh page

**Expected Result:**
- Task is removed from UI with animation
- localStorage is updated after deletion
- Deleted task does not reappear after refresh

### Scenario 6: Clear Completed Tasks
**Steps:**
1. Complete multiple tasks
2. Click "Clear completed" button
3. Refresh page

**Expected Result:**
- All completed tasks are removed
- localStorage is updated
- Only incomplete tasks remain after refresh

### Scenario 7: State Structure Validation
**Steps:**
1. Open DevTools Console
2. Run: `JSON.parse(localStorage.getItem('todoAppState'))`

**Expected Result:**
```javascript
{
  tasks: [
    { id: "...", text: "...", completed: false },
    // ... more tasks
  ],
  currentView: "list"
}
```

### Scenario 8: Corrupted Data Recovery
**Steps:**
1. Open DevTools Console
2. Run: `localStorage.setItem('todoAppState', 'invalid json')`
3. Refresh page

**Expected Result:**
- Application catches the JSON.parse error
- Console shows error message
- Application initializes with sample tasks
- No crashes or errors in UI

### Scenario 9: Empty State Handling
**Steps:**
1. Delete all tasks
2. Refresh page

**Expected Result:**
- Empty state message appears: "No tasks yet. Add one above!"
- localStorage contains empty tasks array
- currentView property is still preserved

**Verification:**
```javascript
const state = JSON.parse(localStorage.getItem('todoAppState'));
console.log(state.tasks.length); // Should be 0
console.log(state.currentView); // Should be 'list'
```

### Scenario 10: Multiple Browser Tabs
**Steps:**
1. Open the app in Tab A
2. Add task: "Task from Tab A"
3. Open the app in Tab B (new tab)
4. Add task: "Task from Tab B" in Tab B
5. Refresh Tab A

**Expected Result:**
- Each tab operates independently
- Tab A shows only its own tasks until refreshed
- After refresh, Tab A shows only "Task from Tab B" (last write wins)

**Note:** This is expected localStorage behavior - no real-time sync between tabs.

## Success Criteria
✅ All acceptance criteria from the ticket are met:
- [x] Application loads state from localStorage on page load
- [x] If state exists, tasks and UI settings are restored
- [x] If no state exists, application initializes with default empty state (sample tasks)
- [x] Task modifications (add, delete, update) persist to localStorage
- [x] State object includes both `tasks` array and `currentView` property
- [x] Page refresh does not cause data loss
