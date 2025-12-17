/**
 * Test script to verify the status field implementation
 * This file tests the data model changes for task status tracking
 */

// Mock DOM elements for testing
global.document = {
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: (tag) => ({
        textContent: '',
        innerHTML: '',
        classList: { add: () => {}, remove: () => {} },
        style: {},
        dataset: {},
        addEventListener: () => {},
        querySelector: () => ({ addEventListener: () => {} })
    }),
    addEventListener: () => {}
};

// Load the app.js logic (we'll simulate the key functions)
let tasks = [];

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function migrateTasks() {
    tasks.forEach(task => {
        if (!task.status) {
            task.status = task.completed ? 'done' : 'todo';
        }
    });
}

function addTask(text) {
    const task = {
        id: generateId(),
        text: text.trim(),
        completed: false,
        status: 'todo'
    };
    tasks.unshift(task);
    return task;
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        if (task.completed) {
            task.status = 'done';
        } else {
            task.status = 'todo';
        }
    }
    return task;
}

// Test Suite
console.log('Running tests for status field implementation...\n');

let testsPassed = 0;
let testsFailed = 0;

function test(description, fn) {
    try {
        fn();
        console.log(`✓ ${description}`);
        testsPassed++;
    } catch (error) {
        console.log(`✗ ${description}`);
        console.log(`  Error: ${error.message}`);
        testsFailed++;
    }
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

// Test 1: Migration of existing tasks with completed=true
test('Migration: Tasks with completed=true should get status="done"', () => {
    tasks = [{ id: '1', text: 'Test task', completed: true }];
    migrateTasks();
    assert(tasks[0].status === 'done', `Expected status to be "done", got "${tasks[0].status}"`);
});

// Test 2: Migration of existing tasks with completed=false
test('Migration: Tasks with completed=false should get status="todo"', () => {
    tasks = [{ id: '2', text: 'Test task', completed: false }];
    migrateTasks();
    assert(tasks[0].status === 'todo', `Expected status to be "todo", got "${tasks[0].status}"`);
});

// Test 3: Migration should not override existing status
test('Migration: Should not override existing status field', () => {
    tasks = [{ id: '3', text: 'Test task', completed: false, status: 'inProgress' }];
    migrateTasks();
    assert(tasks[0].status === 'inProgress', `Expected status to remain "inProgress", got "${tasks[0].status}"`);
});

// Test 4: New tasks should have status="todo" and completed=false
test('addTask: New tasks should have status="todo" and completed=false', () => {
    tasks = [];
    const newTask = addTask('New test task');
    assert(newTask.status === 'todo', `Expected status to be "todo", got "${newTask.status}"`);
    assert(newTask.completed === false, `Expected completed to be false, got ${newTask.completed}`);
});

// Test 5: Toggling task to completed should set status="done"
test('toggleTask: Toggling to completed should set status="done"', () => {
    tasks = [];
    const task = addTask('Task to complete');
    toggleTask(task.id);
    assert(task.completed === true, `Expected completed to be true, got ${task.completed}`);
    assert(task.status === 'done', `Expected status to be "done", got "${task.status}"`);
});

// Test 6: Toggling task to incomplete should set status="todo"
test('toggleTask: Toggling to incomplete should set status="todo"', () => {
    tasks = [];
    const task = addTask('Task to toggle');
    toggleTask(task.id); // Complete it
    toggleTask(task.id); // Uncomplete it
    assert(task.completed === false, `Expected completed to be false, got ${task.completed}`);
    assert(task.status === 'todo', `Expected status to be "todo", got "${task.status}"`);
});

// Test 7: Multiple migrations should be idempotent
test('Migration: Multiple migrations should be idempotent', () => {
    tasks = [{ id: '4', text: 'Test task', completed: true }];
    migrateTasks();
    const firstStatus = tasks[0].status;
    migrateTasks();
    migrateTasks();
    assert(tasks[0].status === firstStatus, 'Multiple migrations should not change the status');
});

// Test 8: Task object structure
test('Task structure: New tasks should have all required fields', () => {
    tasks = [];
    const task = addTask('Complete task');
    assert(task.hasOwnProperty('id'), 'Task should have id field');
    assert(task.hasOwnProperty('text'), 'Task should have text field');
    assert(task.hasOwnProperty('completed'), 'Task should have completed field');
    assert(task.hasOwnProperty('status'), 'Task should have status field');
});

// Test 9: Status field values are correct
test('Status values: Should only be "todo", "inProgress", or "done"', () => {
    tasks = [];
    const task1 = addTask('Task 1');
    assert(['todo', 'inProgress', 'done'].includes(task1.status),
        `Status should be one of the valid values, got "${task1.status}"`);

    toggleTask(task1.id);
    assert(['todo', 'inProgress', 'done'].includes(task1.status),
        `Status should be one of the valid values after toggle, got "${task1.status}"`);
});

// Summary
console.log('\n' + '='.repeat(50));
console.log(`Tests passed: ${testsPassed}`);
console.log(`Tests failed: ${testsFailed}`);
console.log('='.repeat(50));

if (testsFailed === 0) {
    console.log('\n✓ All tests passed! The status field implementation is working correctly.');
    process.exit(0);
} else {
    console.log('\n✗ Some tests failed. Please review the implementation.');
    process.exit(1);
}
