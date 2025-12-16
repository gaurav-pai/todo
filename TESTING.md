# Testing Instructions for Status Field Implementation

## Overview
This document describes how to verify the implementation of the `status` field and its synchronization with the `completed` field.

## Manual Testing via Browser Console

### Setup
1. Open `index.html` in a web browser
2. Open the browser's Developer Console (F12 or right-click → Inspect → Console)

### Test Cases

#### Test 1: Verify Initial State
```javascript
// Check that all sample tasks have both completed and status fields
console.log(tasks);
// Expected: All tasks should have status field ('done' or 'todo') matching their completed state
```

#### Test 2: Create New Task
```javascript
// Add a new task and verify it has status: 'todo'
addTask("Test new task");
console.log(tasks[0]);
// Expected: { ..., completed: false, status: 'todo' }
```

#### Test 3: Toggle Task to Completed
```javascript
// Toggle a task and verify status changes to 'done'
const taskId = tasks[0].id;
toggleTask(taskId);
console.log(tasks.find(t => t.id === taskId));
// Expected: { ..., completed: true, status: 'done' }
```

#### Test 4: Toggle Task Back to Incomplete
```javascript
// Toggle the same task back
toggleTask(taskId);
console.log(tasks.find(t => t.id === taskId));
// Expected: { ..., completed: false, status: 'todo' }
```

#### Test 5: Manual Status Change to 'done'
```javascript
// Manually set status to 'done'
const task = tasks[0];
syncTaskState(task, 'status', 'done');
console.log(task);
// Expected: { ..., completed: true, status: 'done' }
```

#### Test 6: Manual Status Change to 'inProgress'
```javascript
// Manually set status to 'inProgress'
syncTaskState(task, 'status', 'inProgress');
console.log(task);
// Expected: { ..., completed: false, status: 'inProgress' }
```

#### Test 7: Manual Completed Change to true
```javascript
// Manually set completed to true
const task = tasks.find(t => !t.completed);
syncTaskState(task, 'completed', true);
console.log(task);
// Expected: { ..., completed: true, status: 'done' }
```

#### Test 8: Manual Completed Change to false
```javascript
// Manually set completed to false
const task = tasks.find(t => t.completed);
syncTaskState(task, 'completed', false);
console.log(task);
// Expected: { ..., completed: false, status: 'todo' }
```

#### Test 9: Clear Completed Tasks
```javascript
// Verify clearCompletedTasks still works
const before = tasks.length;
clearCompletedTasks();
setTimeout(() => {
    const after = tasks.length;
    console.log(`Tasks before: ${before}, after: ${after}`);
    console.log('No completed tasks remain:', tasks.filter(t => t.completed).length === 0);
}, 350);
```

#### Test 10: Backward Compatibility
```javascript
// Test with a task that doesn't have status field
const oldTask = { id: generateId(), text: 'Old task', completed: false };
tasks.unshift(oldTask);
console.log('Before toggle:', oldTask);
toggleTask(oldTask.id);
console.log('After toggle:', tasks[0]);
// Expected: Task should now have status: 'done' and completed: true
```

## Automated Test Script

An automated test script is provided in `test-sync.js`. To run it:

1. Open `index.html` in a browser
2. Open the Developer Console
3. Copy and paste the contents of `test-sync.js` into the console
4. Press Enter to run all tests
5. Review the test results in the console output

## Expected Behavior Summary

### Two-Way Synchronization Rules

| Action | Result |
|--------|--------|
| Set `status` to `'done'` | `completed` becomes `true` |
| Set `status` to `'todo'` or `'inProgress'` | `completed` becomes `false` |
| Set `completed` to `true` | `status` becomes `'done'` |
| Set `completed` to `false` | `status` becomes `'todo'` |

### Default Values

- New tasks created via `addTask()` get `status: 'todo'` and `completed: false`
- Sample tasks are initialized with appropriate status values matching their completed state

### Backward Compatibility

- Tasks without a `status` field will automatically get one when `toggleTask()` is called
- The status is inferred from the current `completed` value before modification

## Verification Checklist

- [ ] Sample tasks have status field
- [ ] New tasks get status: 'todo'
- [ ] Toggling completion updates status correctly
- [ ] status → completed synchronization works
- [ ] completed → status synchronization works
- [ ] clearCompletedTasks() still functions correctly
- [ ] Backward compatibility with old task format
- [ ] No infinite loops or race conditions
- [ ] All existing UI functionality still works
