/**
 * Simple tests for the task data model and view state management
 * Run with: node app.test.js
 */

// ============================================================================
// Mock DOM environment for testing
// ============================================================================

const mockElements = {};

global.document = {
    getElementById: (id) => mockElements[id] || null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: (tag) => ({
        tagName: tag,
        innerHTML: '',
        textContent: '',
        style: {},
        classList: {
            _classes: [],
            add: function(...classes) { this._classes.push(...classes); },
            remove: function(...classes) { this._classes = this._classes.filter(c => !classes.includes(c)); },
            toggle: function(cls, force) {
                if (force === undefined) {
                    if (this._classes.includes(cls)) {
                        this._classes = this._classes.filter(c => c !== cls);
                    } else {
                        this._classes.push(cls);
                    }
                } else if (force) {
                    if (!this._classes.includes(cls)) this._classes.push(cls);
                } else {
                    this._classes = this._classes.filter(c => c !== cls);
                }
            },
            contains: function(cls) { return this._classes.includes(cls); }
        },
        appendChild: () => {},
        addEventListener: () => {}
    }),
    addEventListener: () => {},
    activeElement: null,
    body: {
        classList: {
            _classes: [],
            add: function(...classes) { this._classes.push(...classes); },
            remove: function(...classes) { this._classes = this._classes.filter(c => !classes.includes(c)); },
            toggle: function(cls, force) {
                if (force === undefined) {
                    if (this._classes.includes(cls)) {
                        this._classes = this._classes.filter(c => c !== cls);
                    } else {
                        this._classes.push(cls);
                    }
                } else if (force) {
                    if (!this._classes.includes(cls)) this._classes.push(cls);
                } else {
                    this._classes = this._classes.filter(c => c !== cls);
                }
            },
            contains: function(cls) { return this._classes.includes(cls); }
        }
    }
};

// Create mock elements
['taskForm', 'taskInput', 'taskList', 'tasksCount', 'clearCompleted', 'emptyState', 'listViewBtn', 'boardViewBtn'].forEach(id => {
    mockElements[id] = {
        innerHTML: '',
        textContent: '',
        value: '',
        style: { display: '' },
        classList: {
            _classes: [],
            add: function(...classes) { this._classes.push(...classes); },
            remove: function(...classes) { this._classes = this._classes.filter(c => !classes.includes(c)); },
            toggle: function(cls, force) {
                if (force === undefined) {
                    if (this._classes.includes(cls)) {
                        this._classes = this._classes.filter(c => c !== cls);
                    } else {
                        this._classes.push(cls);
                    }
                } else if (force) {
                    if (!this._classes.includes(cls)) this._classes.push(cls);
                } else {
                    this._classes = this._classes.filter(c => c !== cls);
                }
            },
            contains: function(cls) { return this._classes.includes(cls); }
        },
        appendChild: () => {},
        addEventListener: function() {},
        focus: () => {}
    };
});

// ============================================================================
// Test utilities
// ============================================================================

let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
    if (condition) {
        console.log(`  ✓ ${message}`);
        testsPassed++;
    } else {
        console.log(`  ✗ ${message}`);
        testsFailed++;
    }
}

function assertEqual(actual, expected, message) {
    if (actual === expected) {
        console.log(`  ✓ ${message}`);
        testsPassed++;
    } else {
        console.log(`  ✗ ${message} (expected: ${expected}, got: ${actual})`);
        testsFailed++;
    }
}

function describe(name, fn) {
    console.log(`\n${name}`);
    fn();
}

// ============================================================================
// Import app.js functions (extract testable functions)
// ============================================================================

// Since app.js is written for browser, we'll recreate the testable functions here

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function syncTaskStatus(task, newCompleted) {
    task.completed = newCompleted;
    if (newCompleted) {
        task.status = 'done';
    } else if (task.status === 'done') {
        task.status = 'todo';
    }
}

function setTaskStatusLogic(task, newStatus) {
    task.status = newStatus;
    task.completed = (newStatus === 'done');
}

function createTask(text) {
    return {
        id: generateId(),
        text: text.trim(),
        completed: false,
        status: 'todo'
    };
}

function createSampleTasks() {
    return [
        { id: generateId(), text: 'Welcome to your todo list!', completed: true, status: 'done' },
        { id: generateId(), text: 'Click the checkbox to complete a task', completed: false, status: 'todo' },
        { id: generateId(), text: 'Add new tasks using the input above', completed: false, status: 'todo' },
    ];
}

// ============================================================================
// Tests
// ============================================================================

describe('Task Data Model', () => {
    describe('New task creation', () => {
        const task = createTask('Test task');
        assertEqual(task.text, 'Test task', 'Task text is set correctly');
        assertEqual(task.completed, false, 'New task completed is false');
        assertEqual(task.status, 'todo', 'New task status is "todo"');
        assert(task.id && task.id.length > 0, 'Task has a unique ID');
    });

    describe('Sample tasks initialization', () => {
        const sampleTasks = createSampleTasks();
        assertEqual(sampleTasks.length, 3, 'Three sample tasks are created');

        const completedTask = sampleTasks[0];
        assertEqual(completedTask.completed, true, 'First sample task is completed');
        assertEqual(completedTask.status, 'done', 'First sample task status is "done"');

        const incompleteTasks = sampleTasks.filter(t => !t.completed);
        assertEqual(incompleteTasks.length, 2, 'Two sample tasks are incomplete');
        assert(incompleteTasks.every(t => t.status === 'todo'), 'Incomplete tasks have status "todo"');
    });
});

describe('Status Synchronization', () => {
    describe('syncTaskStatus - marking as completed', () => {
        const task = { id: '1', text: 'Test', completed: false, status: 'todo' };
        syncTaskStatus(task, true);
        assertEqual(task.completed, true, 'completed is set to true');
        assertEqual(task.status, 'done', 'status is changed to "done"');
    });

    describe('syncTaskStatus - marking as incomplete from done', () => {
        const task = { id: '1', text: 'Test', completed: true, status: 'done' };
        syncTaskStatus(task, false);
        assertEqual(task.completed, false, 'completed is set to false');
        assertEqual(task.status, 'todo', 'status is changed to "todo"');
    });

    describe('syncTaskStatus - marking as incomplete from inProgress', () => {
        const task = { id: '1', text: 'Test', completed: false, status: 'inProgress' };
        syncTaskStatus(task, false);
        assertEqual(task.completed, false, 'completed remains false');
        assertEqual(task.status, 'inProgress', 'status remains "inProgress"');
    });

    describe('setTaskStatusLogic - setting status to done', () => {
        const task = { id: '1', text: 'Test', completed: false, status: 'todo' };
        setTaskStatusLogic(task, 'done');
        assertEqual(task.status, 'done', 'status is set to "done"');
        assertEqual(task.completed, true, 'completed is set to true');
    });

    describe('setTaskStatusLogic - setting status to inProgress', () => {
        const task = { id: '1', text: 'Test', completed: false, status: 'todo' };
        setTaskStatusLogic(task, 'inProgress');
        assertEqual(task.status, 'inProgress', 'status is set to "inProgress"');
        assertEqual(task.completed, false, 'completed is false');
    });

    describe('setTaskStatusLogic - setting status from done to todo', () => {
        const task = { id: '1', text: 'Test', completed: true, status: 'done' };
        setTaskStatusLogic(task, 'todo');
        assertEqual(task.status, 'todo', 'status is set to "todo"');
        assertEqual(task.completed, false, 'completed is set to false');
    });
});

describe('View State Management', () => {
    let currentView = 'list';

    function setView(view) {
        currentView = view;
        document.body.classList.remove('view-list', 'view-board');
        document.body.classList.add(`view-${view}`);
    }

    describe('Initial view state', () => {
        assertEqual(currentView, 'list', 'Initial view is "list"');
    });

    describe('Switching to board view', () => {
        setView('board');
        assertEqual(currentView, 'board', 'currentView is "board"');
        assert(document.body.classList.contains('view-board'), 'body has "view-board" class');
        assert(!document.body.classList.contains('view-list'), 'body does not have "view-list" class');
    });

    describe('Switching back to list view', () => {
        setView('list');
        assertEqual(currentView, 'list', 'currentView is "list"');
        assert(document.body.classList.contains('view-list'), 'body has "view-list" class');
        assert(!document.body.classList.contains('view-board'), 'body does not have "view-board" class');
    });
});

describe('Task Status Values', () => {
    const validStatuses = ['todo', 'inProgress', 'done'];

    describe('Valid status values', () => {
        validStatuses.forEach(status => {
            const task = { id: '1', text: 'Test', completed: false, status: 'todo' };
            setTaskStatusLogic(task, status);
            assertEqual(task.status, status, `Status "${status}" is a valid value`);
        });
    });

    describe('Status-completed mapping', () => {
        assertEqual(validStatuses.includes('done'), true, '"done" is a valid status');

        const taskDone = { status: 'done', completed: false };
        setTaskStatusLogic(taskDone, 'done');
        assertEqual(taskDone.completed, true, 'done status maps to completed=true');

        const taskTodo = { status: 'done', completed: true };
        setTaskStatusLogic(taskTodo, 'todo');
        assertEqual(taskTodo.completed, false, 'todo status maps to completed=false');

        const taskInProgress = { status: 'done', completed: true };
        setTaskStatusLogic(taskInProgress, 'inProgress');
        assertEqual(taskInProgress.completed, false, 'inProgress status maps to completed=false');
    });
});

// ============================================================================
// Test Results Summary
// ============================================================================

console.log('\n========================================');
console.log('Test Results Summary');
console.log('========================================');
console.log(`Total: ${testsPassed + testsFailed}`);
console.log(`Passed: ${testsPassed}`);
console.log(`Failed: ${testsFailed}`);
console.log('========================================');

if (testsFailed > 0) {
    process.exit(1);
} else {
    console.log('\nAll tests passed! ✓');
    process.exit(0);
}
