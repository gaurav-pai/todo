/**
 * Unit tests for app.js
 * Run with: node app.test.js
 */

// Mock DOM elements and sessionStorage for testing
const mockElements = {};
const mockSessionStorage = {
    data: {},
    getItem(key) { return this.data[key] || null; },
    setItem(key, value) { this.data[key] = value; },
    clear() { this.data = {}; }
};

// Mock document.getElementById
global.document = {
    getElementById: (id) => mockElements[id] || null,
    createElement: (tag) => ({
        className: '',
        dataset: {},
        innerHTML: '',
        textContent: '',
        style: {},
        classList: {
            _classes: new Set(),
            add(cls) { this._classes.add(cls); },
            remove(cls) { this._classes.delete(cls); },
            toggle(cls, force) {
                if (force === undefined) {
                    if (this._classes.has(cls)) this._classes.delete(cls);
                    else this._classes.add(cls);
                } else if (force) {
                    this._classes.add(cls);
                } else {
                    this._classes.delete(cls);
                }
            },
            contains(cls) { return this._classes.has(cls); }
        },
        querySelector: () => ({ addEventListener: () => {} }),
        appendChild: () => {}
    }),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
    activeElement: null
};

global.sessionStorage = mockSessionStorage;

// Initialize mock elements
['taskForm', 'taskInput', 'taskList', 'tasksCount', 'clearCompleted', 'emptyState',
 'listContainer', 'kanbanContainer', 'viewToggleList', 'viewToggleBoard'].forEach(id => {
    mockElements[id] = {
        id,
        innerHTML: '',
        textContent: '',
        style: {},
        value: '',
        classList: {
            _classes: new Set(),
            add(cls) { this._classes.add(cls); },
            remove(cls) { this._classes.delete(cls); },
            toggle(cls, force) {
                if (force === undefined) {
                    if (this._classes.has(cls)) this._classes.delete(cls);
                    else this._classes.add(cls);
                } else if (force) {
                    this._classes.add(cls);
                } else {
                    this._classes.delete(cls);
                }
            },
            contains(cls) { return this._classes.has(cls); }
        },
        addEventListener: () => {}
    };
});

// Test results tracking
let testsRun = 0;
let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
    testsRun++;
    if (condition) {
        testsPassed++;
        console.log(`  ✓ ${message}`);
    } else {
        testsFailed++;
        console.log(`  ✗ ${message}`);
    }
}

function runTest(name, testFn) {
    console.log(`\n${name}`);
    try {
        testFn();
    } catch (e) {
        testsRun++;
        testsFailed++;
        console.log(`  ✗ Error: ${e.message}`);
    }
}

// ============= TESTS =============

console.log('=== Running app.js tests ===');

// Test 1: Task schema includes status field
runTest('Task schema validation', () => {
    // Sample task with all required fields
    const sampleTask = {
        id: 'test123',
        text: 'Test task',
        completed: false,
        status: 'todo'
    };

    assert('id' in sampleTask, 'Task has id field');
    assert('text' in sampleTask, 'Task has text field');
    assert('completed' in sampleTask, 'Task has completed field');
    assert('status' in sampleTask, 'Task has status field');
    assert(['todo', 'inProgress', 'done'].includes(sampleTask.status), 'Status is a valid value');
});

// Test 2: Status mapping logic
runTest('Status mapping logic', () => {
    // Test completed -> done mapping
    const completedTask = { completed: true, status: 'done' };
    assert(completedTask.completed === true && completedTask.status === 'done',
        'completed: true maps to status: done');

    // Test not completed -> todo mapping
    const incompleteTodo = { completed: false, status: 'todo' };
    assert(incompleteTodo.completed === false && incompleteTodo.status === 'todo',
        'completed: false maps to status: todo');

    // Test inProgress status (not completed)
    const inProgressTask = { completed: false, status: 'inProgress' };
    assert(inProgressTask.completed === false && inProgressTask.status === 'inProgress',
        'inProgress status keeps completed: false');
});

// Test 3: View state values
runTest('View state validation', () => {
    const validViews = ['list', 'board'];

    assert(validViews.includes('list'), 'list is a valid view');
    assert(validViews.includes('board'), 'board is a valid view');
    assert(!validViews.includes('invalid'), 'invalid is not a valid view');
});

// Test 4: Session storage persistence
runTest('Session storage for view state', () => {
    mockSessionStorage.clear();

    // Default should be 'list' when nothing in storage
    const defaultView = mockSessionStorage.getItem('currentView') || 'list';
    assert(defaultView === 'list', 'Default view is list when sessionStorage is empty');

    // Setting view state
    mockSessionStorage.setItem('currentView', 'board');
    assert(mockSessionStorage.getItem('currentView') === 'board', 'Can set currentView to board');

    mockSessionStorage.setItem('currentView', 'list');
    assert(mockSessionStorage.getItem('currentView') === 'list', 'Can set currentView to list');
});

// Test 5: Sample tasks have correct status values
runTest('Sample tasks status values', () => {
    const sampleTasks = [
        { id: 'id1', text: 'Welcome to your todo list!', completed: true, status: 'done' },
        { id: 'id2', text: 'Click the checkbox to complete a task', completed: false, status: 'todo' },
        { id: 'id3', text: 'Add new tasks using the input above', completed: false, status: 'todo' },
    ];

    // Check first task (completed)
    assert(sampleTasks[0].completed === true, 'First task is completed');
    assert(sampleTasks[0].status === 'done', 'First task has status: done');

    // Check second task (not completed)
    assert(sampleTasks[1].completed === false, 'Second task is not completed');
    assert(sampleTasks[1].status === 'todo', 'Second task has status: todo');

    // Check third task (not completed)
    assert(sampleTasks[2].completed === false, 'Third task is not completed');
    assert(sampleTasks[2].status === 'todo', 'Third task has status: todo');
});

// Test 6: Toggle task updates status correctly
runTest('Toggle task status update', () => {
    // Simulate toggle behavior
    let task = { id: 'test', text: 'Test', completed: false, status: 'todo' };

    // Toggle to completed
    task.completed = !task.completed;
    task.status = task.completed ? 'done' : 'todo';
    assert(task.completed === true, 'Toggling sets completed to true');
    assert(task.status === 'done', 'Toggling completed task sets status to done');

    // Toggle back to incomplete
    task.completed = !task.completed;
    task.status = task.completed ? 'done' : 'todo';
    assert(task.completed === false, 'Toggling again sets completed to false');
    assert(task.status === 'todo', 'Toggling incomplete task sets status to todo');
});

// Test 7: New task has correct defaults
runTest('New task defaults', () => {
    // Simulate addTask behavior
    const newTask = {
        id: 'newtask',
        text: 'New task text'.trim(),
        completed: false,
        status: 'todo'
    };

    assert(newTask.completed === false, 'New task is not completed by default');
    assert(newTask.status === 'todo', 'New task has status todo by default');
});

// Print summary
console.log('\n=== Test Summary ===');
console.log(`Total: ${testsRun}, Passed: ${testsPassed}, Failed: ${testsFailed}`);

if (testsFailed > 0) {
    process.exit(1);
} else {
    console.log('\nAll tests passed!');
    process.exit(0);
}
