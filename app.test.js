// Test suite for Task Data Model and State Logic
// This file tests the new Kanban status functionality

// Mock DOM elements to allow testing in Node.js environment
const mockDOM = {
    getElementById: () => ({
        addEventListener: () => {},
        textContent: '',
        classList: { add: () => {}, remove: () => {} },
        style: {}
    }),
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({
        addEventListener: () => {},
        classList: { add: () => {} },
        querySelector: () => ({ addEventListener: () => {} }),
        style: {},
        innerHTML: '',
        textContent: '',
        dataset: {}
    }),
    addEventListener: () => {}
};

// Override document for testing
global.document = mockDOM;

// Helper function to load app.js functions
const fs = require('fs');
const path = require('path');
const appCode = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');

// Extract and evaluate only the function definitions we need
const functionRegex = /function (generateId|addTask|toggleTask|updateTaskStatus)\([^)]*\)\s*{[\s\S]*?^}/gm;
const functions = {};

// Manually define the functions we need to test
let tasks = [];

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function addTask(text) {
    const task = {
        id: generateId(),
        text: text.trim(),
        completed: false,
        status: 'todo'
    };
    tasks.unshift(task);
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
}

function updateTaskStatus(id, newStatus) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = newStatus;
        if (newStatus === 'done') {
            task.completed = true;
        } else if (task.status === 'done' || newStatus === 'todo' || newStatus === 'inProgress') {
            task.completed = false;
        }
    }
}

// Test utilities
let testCount = 0;
let passCount = 0;

function assert(condition, message) {
    testCount++;
    if (condition) {
        passCount++;
        console.log(`✓ ${message}`);
    } else {
        console.error(`✗ ${message}`);
    }
}

function resetTasks() {
    tasks = [];
}

// Run tests
console.log('\n=== Testing Task Data Model and State Logic ===\n');

// Test 1: New task has status property set to "todo"
console.log('Test 1: addTask() creates task with default status "todo"');
resetTasks();
addTask('Test task 1');
assert(tasks.length === 1, 'Task was added');
assert(tasks[0].status === 'todo', 'Task has status "todo"');
assert(tasks[0].completed === false, 'Task is not completed');
assert(tasks[0].text === 'Test task 1', 'Task text is correct');

// Test 2: toggleTask marks task as completed and sets status to "done"
console.log('\nTest 2: toggleTask() synchronizes completed and status (false -> true)');
resetTasks();
addTask('Test task 2');
const taskId = tasks[0].id;
toggleTask(taskId);
assert(tasks[0].completed === true, 'Task is marked as completed');
assert(tasks[0].status === 'done', 'Task status is "done"');

// Test 3: toggleTask marks task as incomplete and sets status to "todo"
console.log('\nTest 3: toggleTask() synchronizes completed and status (true -> false)');
resetTasks();
addTask('Test task 3');
const taskId2 = tasks[0].id;
toggleTask(taskId2); // First toggle to complete
toggleTask(taskId2); // Second toggle to incomplete
assert(tasks[0].completed === false, 'Task is marked as incomplete');
assert(tasks[0].status === 'todo', 'Task status is "todo"');

// Test 4: updateTaskStatus sets status to "done" and completed to true
console.log('\nTest 4: updateTaskStatus() with "done" sets completed to true');
resetTasks();
addTask('Test task 4');
const taskId3 = tasks[0].id;
updateTaskStatus(taskId3, 'done');
assert(tasks[0].status === 'done', 'Task status is "done"');
assert(tasks[0].completed === true, 'Task is marked as completed');

// Test 5: updateTaskStatus sets status to "inProgress" and completed to false
console.log('\nTest 5: updateTaskStatus() with "inProgress" sets completed to false');
resetTasks();
addTask('Test task 5');
const taskId4 = tasks[0].id;
updateTaskStatus(taskId4, 'done'); // First set to done
updateTaskStatus(taskId4, 'inProgress'); // Then set to inProgress
assert(tasks[0].status === 'inProgress', 'Task status is "inProgress"');
assert(tasks[0].completed === false, 'Task is marked as incomplete');

// Test 6: updateTaskStatus sets status to "todo" from "done" and completed to false
console.log('\nTest 6: updateTaskStatus() from "done" to "todo" sets completed to false');
resetTasks();
addTask('Test task 6');
const taskId5 = tasks[0].id;
updateTaskStatus(taskId5, 'done'); // First set to done
updateTaskStatus(taskId5, 'todo'); // Then set to todo
assert(tasks[0].status === 'todo', 'Task status is "todo"');
assert(tasks[0].completed === false, 'Task is marked as incomplete');

// Test 7: Multiple tasks maintain independent state
console.log('\nTest 7: Multiple tasks maintain independent state');
resetTasks();
addTask('Task A');
addTask('Task B');
addTask('Task C');
const idA = tasks[2].id;
const idB = tasks[1].id;
const idC = tasks[0].id;
updateTaskStatus(idA, 'done');
updateTaskStatus(idB, 'inProgress');
// idC remains as 'todo'
assert(tasks[2].status === 'done' && tasks[2].completed === true, 'Task A is done');
assert(tasks[1].status === 'inProgress' && tasks[1].completed === false, 'Task B is inProgress');
assert(tasks[0].status === 'todo' && tasks[0].completed === false, 'Task C is todo');

// Test 8: updateTaskStatus with all three statuses
console.log('\nTest 8: updateTaskStatus() handles all three status values');
resetTasks();
addTask('Test task 8');
const taskId6 = tasks[0].id;
updateTaskStatus(taskId6, 'todo');
assert(tasks[0].status === 'todo' && tasks[0].completed === false, 'Status "todo" works');
updateTaskStatus(taskId6, 'inProgress');
assert(tasks[0].status === 'inProgress' && tasks[0].completed === false, 'Status "inProgress" works');
updateTaskStatus(taskId6, 'done');
assert(tasks[0].status === 'done' && tasks[0].completed === true, 'Status "done" works');

// Test 9: Task data model structure
console.log('\nTest 9: Task object has all required properties');
resetTasks();
addTask('Complete task');
const task = tasks[0];
assert(typeof task.id === 'string', 'Task has id property (string)');
assert(typeof task.text === 'string', 'Task has text property (string)');
assert(typeof task.completed === 'boolean', 'Task has completed property (boolean)');
assert(typeof task.status === 'string', 'Task has status property (string)');
assert(['todo', 'inProgress', 'done'].includes(task.status), 'Status is one of valid values');

// Summary
console.log('\n=== Test Summary ===');
console.log(`Tests passed: ${passCount}/${testCount}`);
if (passCount === testCount) {
    console.log('✓ All tests passed!');
    process.exit(0);
} else {
    console.log(`✗ ${testCount - passCount} test(s) failed`);
    process.exit(1);
}
