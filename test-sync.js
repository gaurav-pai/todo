/**
 * Simple Node.js test for the synchronization logic
 * Tests the core functions without requiring a browser environment
 */

// Mock the DOM and define the functions we need
let tasks = [];

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        task.status = task.completed ? 'done' : 'todo';
    }
}

function updateTaskStatus(id, newStatus) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = newStatus;
        task.completed = (newStatus === 'done');
    }
}

// Test runner
let passedTests = 0;
let failedTests = 0;

function test(name, fn) {
    try {
        fn();
        passedTests++;
        console.log(`✓ ${name}`);
    } catch (error) {
        failedTests++;
        console.log(`✗ ${name}`);
        console.log(`  Error: ${error.message}`);
    }
}

function assertEquals(actual, expected, message) {
    if (actual !== expected) {
        throw new Error(`${message}\n  Expected: ${expected}\n  Actual: ${actual}`);
    }
}

console.log('\n=== Testing Bi-directional Sync Logic ===\n');

// Test 1
test('toggleTask: uncompleted -> completed sets status to "done"', () => {
    tasks = [{ id: '1', text: 'Test', completed: false, status: 'todo' }];
    toggleTask('1');
    assertEquals(tasks[0].completed, true, 'Task should be completed');
    assertEquals(tasks[0].status, 'done', 'Status should be "done"');
});

// Test 2
test('toggleTask: completed -> uncompleted sets status to "todo"', () => {
    tasks = [{ id: '2', text: 'Test', completed: true, status: 'done' }];
    toggleTask('2');
    assertEquals(tasks[0].completed, false, 'Task should not be completed');
    assertEquals(tasks[0].status, 'todo', 'Status should be "todo"');
});

// Test 3
test('toggleTask: inProgress -> completed sets status to "done"', () => {
    tasks = [{ id: '3', text: 'Test', completed: false, status: 'inProgress' }];
    toggleTask('3');
    assertEquals(tasks[0].completed, true, 'Task should be completed');
    assertEquals(tasks[0].status, 'done', 'Status should be "done"');
});

// Test 4
test('updateTaskStatus: setting status to "done" sets completed to true', () => {
    tasks = [{ id: '4', text: 'Test', completed: false, status: 'todo' }];
    updateTaskStatus('4', 'done');
    assertEquals(tasks[0].completed, true, 'Task should be completed');
    assertEquals(tasks[0].status, 'done', 'Status should be "done"');
});

// Test 5
test('updateTaskStatus: setting status to "todo" sets completed to false', () => {
    tasks = [{ id: '5', text: 'Test', completed: true, status: 'done' }];
    updateTaskStatus('5', 'todo');
    assertEquals(tasks[0].completed, false, 'Task should not be completed');
    assertEquals(tasks[0].status, 'todo', 'Status should be "todo"');
});

// Test 6
test('updateTaskStatus: setting status to "inProgress" sets completed to false', () => {
    tasks = [{ id: '6', text: 'Test', completed: true, status: 'done' }];
    updateTaskStatus('6', 'inProgress');
    assertEquals(tasks[0].completed, false, 'Task should not be completed');
    assertEquals(tasks[0].status, 'inProgress', 'Status should be "inProgress"');
});

// Test 7
test('Multiple toggleTask calls maintain consistency', () => {
    tasks = [{ id: '7', text: 'Test', completed: false, status: 'todo' }];

    toggleTask('7');
    assertEquals(tasks[0].completed, true, 'Should be completed after 1st toggle');
    assertEquals(tasks[0].status, 'done', 'Status should be "done" after 1st toggle');

    toggleTask('7');
    assertEquals(tasks[0].completed, false, 'Should not be completed after 2nd toggle');
    assertEquals(tasks[0].status, 'todo', 'Status should be "todo" after 2nd toggle');

    toggleTask('7');
    assertEquals(tasks[0].completed, true, 'Should be completed after 3rd toggle');
    assertEquals(tasks[0].status, 'done', 'Status should be "done" after 3rd toggle');
});

// Test 8
test('updateTaskStatus: workflow todo -> inProgress -> done', () => {
    tasks = [{ id: '8', text: 'Test', completed: false, status: 'todo' }];

    updateTaskStatus('8', 'inProgress');
    assertEquals(tasks[0].completed, false, 'Should not be completed in inProgress');
    assertEquals(tasks[0].status, 'inProgress', 'Status should be "inProgress"');

    updateTaskStatus('8', 'done');
    assertEquals(tasks[0].completed, true, 'Should be completed in done');
    assertEquals(tasks[0].status, 'done', 'Status should be "done"');
});

// Test 9
test('updateTaskStatus: done -> todo uncompletes task', () => {
    tasks = [{ id: '9', text: 'Test', completed: true, status: 'done' }];

    updateTaskStatus('9', 'todo');
    assertEquals(tasks[0].completed, false, 'Should not be completed');
    assertEquals(tasks[0].status, 'todo', 'Status should be "todo"');
});

// Test 10: Edge case - toggle then update
test('Mixed operations: toggle then updateTaskStatus', () => {
    tasks = [{ id: '10', text: 'Test', completed: false, status: 'todo' }];

    toggleTask('10'); // todo -> done
    assertEquals(tasks[0].completed, true, 'Should be completed after toggle');
    assertEquals(tasks[0].status, 'done', 'Status should be "done" after toggle');

    updateTaskStatus('10', 'inProgress'); // done -> inProgress
    assertEquals(tasks[0].completed, false, 'Should not be completed after moving to inProgress');
    assertEquals(tasks[0].status, 'inProgress', 'Status should be "inProgress"');

    toggleTask('10'); // inProgress -> done
    assertEquals(tasks[0].completed, true, 'Should be completed after toggle from inProgress');
    assertEquals(tasks[0].status, 'done', 'Status should be "done" after toggle');
});

// Summary
console.log(`\n=== Summary ===`);
console.log(`Total: ${passedTests + failedTests} tests`);
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${failedTests}\n`);

process.exit(failedTests > 0 ? 1 : 0);
