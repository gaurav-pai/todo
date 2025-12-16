#!/usr/bin/env node

/**
 * Unit tests for the syncTaskState function
 * Can be run with: node test-sync-node.js
 */

// Copy of the syncTaskState function from app.js
function syncTaskState(task, changedField, newValue) {
    if (changedField === 'status') {
        // status changed: update completed accordingly
        task.status = newValue;
        task.completed = (newValue === 'done');
    } else if (changedField === 'completed') {
        // completed changed: update status accordingly
        task.completed = newValue;
        task.status = newValue ? 'done' : 'todo';
    }
}

// Test helper
function assertEquals(actual, expected, testName) {
    if (actual === expected) {
        console.log(`✅ ${testName}`);
        return true;
    } else {
        console.log(`❌ ${testName}: Expected ${expected}, got ${actual}`);
        return false;
    }
}

// Run tests
console.log("=== Running Unit Tests for syncTaskState ===\n");

let passed = 0;
let failed = 0;

// Test 1: status → 'done' sets completed to true
console.log("Test 1: Setting status to 'done'");
let task1 = { id: '1', text: 'Task 1', completed: false, status: 'todo' };
syncTaskState(task1, 'status', 'done');
if (assertEquals(task1.status, 'done', '  status is "done"') &&
    assertEquals(task1.completed, true, '  completed is true')) {
    passed++;
} else {
    failed++;
}

// Test 2: status → 'todo' sets completed to false
console.log("\nTest 2: Setting status to 'todo'");
let task2 = { id: '2', text: 'Task 2', completed: true, status: 'done' };
syncTaskState(task2, 'status', 'todo');
if (assertEquals(task2.status, 'todo', '  status is "todo"') &&
    assertEquals(task2.completed, false, '  completed is false')) {
    passed++;
} else {
    failed++;
}

// Test 3: status → 'inProgress' sets completed to false
console.log("\nTest 3: Setting status to 'inProgress'");
let task3 = { id: '3', text: 'Task 3', completed: true, status: 'done' };
syncTaskState(task3, 'status', 'inProgress');
if (assertEquals(task3.status, 'inProgress', '  status is "inProgress"') &&
    assertEquals(task3.completed, false, '  completed is false')) {
    passed++;
} else {
    failed++;
}

// Test 4: completed → true sets status to 'done'
console.log("\nTest 4: Setting completed to true");
let task4 = { id: '4', text: 'Task 4', completed: false, status: 'todo' };
syncTaskState(task4, 'completed', true);
if (assertEquals(task4.completed, true, '  completed is true') &&
    assertEquals(task4.status, 'done', '  status is "done"')) {
    passed++;
} else {
    failed++;
}

// Test 5: completed → false sets status to 'todo'
console.log("\nTest 5: Setting completed to false");
let task5 = { id: '5', text: 'Task 5', completed: true, status: 'done' };
syncTaskState(task5, 'completed', false);
if (assertEquals(task5.completed, false, '  completed is false') &&
    assertEquals(task5.status, 'todo', '  status is "todo"')) {
    passed++;
} else {
    failed++;
}

// Test 6: Multiple status changes
console.log("\nTest 6: Multiple consecutive status changes");
let task6 = { id: '6', text: 'Task 6', completed: false, status: 'todo' };
syncTaskState(task6, 'status', 'inProgress');
syncTaskState(task6, 'status', 'done');
syncTaskState(task6, 'status', 'todo');
if (assertEquals(task6.status, 'todo', '  final status is "todo"') &&
    assertEquals(task6.completed, false, '  final completed is false')) {
    passed++;
} else {
    failed++;
}

// Test 7: Multiple completed changes
console.log("\nTest 7: Multiple consecutive completed changes");
let task7 = { id: '7', text: 'Task 7', completed: false, status: 'todo' };
syncTaskState(task7, 'completed', true);
syncTaskState(task7, 'completed', false);
syncTaskState(task7, 'completed', true);
if (assertEquals(task7.completed, true, '  final completed is true') &&
    assertEquals(task7.status, 'done', '  final status is "done"')) {
    passed++;
} else {
    failed++;
}

// Test 8: Alternating changes between status and completed
console.log("\nTest 8: Alternating between status and completed changes");
let task8 = { id: '8', text: 'Task 8', completed: false, status: 'todo' };
syncTaskState(task8, 'status', 'done');        // completed becomes true
syncTaskState(task8, 'completed', false);      // status becomes 'todo'
syncTaskState(task8, 'status', 'inProgress');  // completed stays false
syncTaskState(task8, 'completed', true);       // status becomes 'done'
if (assertEquals(task8.completed, true, '  final completed is true') &&
    assertEquals(task8.status, 'done', '  final status is "done"')) {
    passed++;
} else {
    failed++;
}

// Summary
console.log("\n=== Test Summary ===");
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
console.log(failed === 0 ? "✅ All tests passed!" : `❌ ${failed} test(s) failed`);

process.exit(failed === 0 ? 0 : 1);
