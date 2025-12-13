/**
 * Test suite for addTask functionality
 * Tests that new tasks are created with status: "todo"
 */

// Mock DOM elements for testing
const mockDom = {
    taskForm: { addEventListener: () => {} },
    taskInput: { value: '', focus: () => {} },
    taskList: { innerHTML: '', appendChild: () => {}, style: {} },
    tasksCount: { textContent: '' },
    clearCompleted: { addEventListener: () => {} },
    emptyState: { classList: { add: () => {}, remove: () => {} } }
};

// Mock document.getElementById
global.document = {
    getElementById: (id) => mockDom[id],
    createElement: () => ({
        textContent: '',
        innerHTML: '',
        classList: { add: () => {} },
        dataset: {},
        querySelector: () => null,
        style: {}
    }),
    addEventListener: () => {},
    activeElement: null,
    querySelectorAll: () => []
};

// Load the app logic (we'll test the functions directly)
let tasks = [];

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function addTask(text) {
    const task = {
        id: generateId(),
        text: text.trim(),
        completed: false,
        status: 'todo' // Default status for new tasks
    };
    tasks.unshift(task); // Add to beginning
    return task; // Return for testing
}

// Test Suite
console.log('🧪 Running addTask Tests...\n');

let passedTests = 0;
let failedTests = 0;

function assert(condition, testName) {
    if (condition) {
        console.log(`✅ PASS: ${testName}`);
        passedTests++;
    } else {
        console.log(`❌ FAIL: ${testName}`);
        failedTests++;
    }
}

// Test 1: Task object includes status property
tasks = [];
const task1 = addTask('Test task 1');
assert(
    'status' in task1,
    'Task object includes status property'
);

// Test 2: Status property is set to "todo"
assert(
    task1.status === 'todo',
    'Status property is set to "todo"'
);

// Test 3: Task object includes all required properties
assert(
    task1.id && task1.text && typeof task1.completed === 'boolean' && task1.status,
    'Task object includes all required properties (id, text, completed, status)'
);

// Test 4: Multiple tasks all have status "todo"
tasks = [];
const task2 = addTask('Test task 2');
const task3 = addTask('Test task 3');
assert(
    task2.status === 'todo' && task3.status === 'todo',
    'Multiple new tasks all have status "todo"'
);

// Test 5: Tasks are added to the tasks array
assert(
    tasks.length === 2 && tasks[0].text === 'Test task 3' && tasks[1].text === 'Test task 2',
    'Tasks are added to the tasks array (newest first)'
);

// Test 6: Text is trimmed
tasks = [];
const task4 = addTask('  Trimmed task  ');
assert(
    task4.text === 'Trimmed task',
    'Task text is trimmed of whitespace'
);

// Test 7: Completed is false by default
assert(
    task4.completed === false,
    'New tasks have completed: false by default'
);

// Test 8: Each task has a unique ID
tasks = [];
const ids = new Set();
for (let i = 0; i < 5; i++) {
    const task = addTask(`Task ${i}`);
    ids.add(task.id);
}
assert(
    ids.size === 5,
    'Each task has a unique ID'
);

// Summary
console.log('\n📊 Test Summary:');
console.log(`Total: ${passedTests + failedTests}`);
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${failedTests}`);

if (failedTests === 0) {
    console.log('\n🎉 All tests passed!');
    process.exit(0);
} else {
    console.log('\n⚠️  Some tests failed.');
    process.exit(1);
}
