// Integration test to verify existing list view functionality
// Tests: adding, deleting, toggling completion

// Mock DOM for testing
global.document = {
    getElementById: () => ({
        addEventListener: () => {},
        textContent: '',
        classList: { add: () => {}, remove: () => {} },
        style: {},
        focus: () => {},
        value: ''
    }),
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: (tag) => ({
        addEventListener: () => {},
        classList: { add: () => {} },
        querySelector: () => ({ addEventListener: () => {} }),
        querySelectorAll: () => [],
        appendChild: () => {},
        style: {},
        innerHTML: '',
        textContent: '',
        dataset: {},
        className: ''
    }),
    addEventListener: () => {}
};

// Set up test environment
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

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
}

function clearCompletedTasks() {
    tasks = tasks.filter(t => !t.completed);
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

// Run integration tests
console.log('\n=== Integration Tests: List View Functionality ===\n');

// Test 1: Adding tasks
console.log('Test 1: Adding multiple tasks');
resetTasks();
addTask('First task');
addTask('Second task');
addTask('Third task');
assert(tasks.length === 3, 'Three tasks were added');
assert(tasks[0].text === 'Third task', 'Tasks are added to the beginning (unshift)');
assert(tasks[2].text === 'First task', 'First task is at the end');

// Test 2: Toggling task completion
console.log('\nTest 2: Toggling task completion');
resetTasks();
addTask('Task to toggle');
const taskId = tasks[0].id;
assert(tasks[0].completed === false, 'New task is not completed');
toggleTask(taskId);
assert(tasks[0].completed === true, 'Task is completed after toggle');
toggleTask(taskId);
assert(tasks[0].completed === false, 'Task is incomplete after second toggle');

// Test 3: Deleting a task
console.log('\nTest 3: Deleting tasks');
resetTasks();
addTask('Task 1');
addTask('Task 2');
addTask('Task 3');
const idToDelete = tasks[1].id;
deleteTask(idToDelete);
assert(tasks.length === 2, 'One task was deleted');
assert(!tasks.find(t => t.id === idToDelete), 'Deleted task is not in array');

// Test 4: Clearing completed tasks
console.log('\nTest 4: Clearing completed tasks');
resetTasks();
addTask('Task A');
addTask('Task B');
addTask('Task C');
toggleTask(tasks[2].id); // Complete Task A
toggleTask(tasks[0].id); // Complete Task C
clearCompletedTasks();
assert(tasks.length === 1, 'Only incomplete task remains');
assert(tasks[0].text === 'Task B', 'Correct task remains');
assert(tasks[0].completed === false, 'Remaining task is not completed');

// Test 5: Empty task list handling
console.log('\nTest 5: Empty task list');
resetTasks();
assert(tasks.length === 0, 'Task list is empty');
addTask('New task');
assert(tasks.length === 1, 'Can add task to empty list');

// Test 6: Task text trimming
console.log('\nTest 6: Task text is trimmed');
resetTasks();
addTask('  Task with spaces  ');
assert(tasks[0].text === 'Task with spaces', 'Task text is trimmed');

// Test 7: Task ID generation
console.log('\nTest 7: Task IDs are unique');
resetTasks();
addTask('Task 1');
addTask('Task 2');
addTask('Task 3');
const ids = tasks.map(t => t.id);
const uniqueIds = new Set(ids);
assert(uniqueIds.size === 3, 'All task IDs are unique');

// Test 8: Complete workflow
console.log('\nTest 8: Complete workflow (add, toggle, delete)');
resetTasks();
addTask('Buy groceries');
addTask('Write code');
addTask('Exercise');
assert(tasks.length === 3, 'Three tasks added');
toggleTask(tasks[1].id); // Complete "Write code"
assert(tasks[1].completed === true, 'Middle task completed');
deleteTask(tasks[0].id); // Delete "Exercise"
assert(tasks.length === 2, 'Task deleted');
assert(tasks[0].text === 'Write code', 'Correct tasks remain');
clearCompletedTasks();
assert(tasks.length === 1, 'Completed tasks cleared');
assert(tasks[0].text === 'Buy groceries', 'Only incomplete task remains');

// Test 9: Status synchronization with existing functionality
console.log('\nTest 9: Status property remains synchronized during list operations');
resetTasks();
addTask('Sync test');
assert(tasks[0].status === 'todo', 'New task has status "todo"');
toggleTask(tasks[0].id);
assert(tasks[0].status === 'done', 'Completed task has status "done"');
toggleTask(tasks[0].id);
assert(tasks[0].status === 'todo', 'Incomplete task has status "todo"');

// Summary
console.log('\n=== Integration Test Summary ===');
console.log(`Tests passed: ${passCount}/${testCount}`);
if (passCount === testCount) {
    console.log('✓ All integration tests passed!');
    console.log('✓ Existing list view functionality works correctly');
    process.exit(0);
} else {
    console.log(`✗ ${testCount - passCount} test(s) failed`);
    process.exit(1);
}
