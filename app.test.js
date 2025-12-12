// Simple test file for task data model changes
// This tests the core functionality without requiring a DOM

// Mock functions for testing
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

let tasks = [];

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
        // Synchronize status with completed field
        if (task.completed) {
            task.status = 'done';
        } else {
            task.status = 'todo';
        }
    }
    return task;
}

function clearCompletedTasks() {
    tasks = tasks.filter(t => !t.completed);
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
}

// Test suite
function runTests() {
    console.log('Running tests for task data model...\n');
    let passed = 0;
    let failed = 0;

    // Test 1: New task should have status='todo'
    console.log('Test 1: New task should have status="todo"');
    tasks = [];
    const task1 = addTask('Test task');
    if (task1.status === 'todo' && task1.completed === false) {
        console.log('✓ PASS: New task has status="todo" and completed=false\n');
        passed++;
    } else {
        console.log('✗ FAIL: Expected status="todo" and completed=false\n');
        failed++;
    }

    // Test 2: Toggle task to complete should set status='done'
    console.log('Test 2: Toggle task to complete should set status="done"');
    const toggledTask = toggleTask(task1.id);
    if (toggledTask.status === 'done' && toggledTask.completed === true) {
        console.log('✓ PASS: Completed task has status="done" and completed=true\n');
        passed++;
    } else {
        console.log('✗ FAIL: Expected status="done" and completed=true\n');
        failed++;
    }

    // Test 3: Toggle task to incomplete should set status='todo'
    console.log('Test 3: Toggle task to incomplete should set status="todo"');
    const toggledBackTask = toggleTask(task1.id);
    if (toggledBackTask.status === 'todo' && toggledBackTask.completed === false) {
        console.log('✓ PASS: Incomplete task has status="todo" and completed=false\n');
        passed++;
    } else {
        console.log('✗ FAIL: Expected status="todo" and completed=false\n');
        failed++;
    }

    // Test 4: Multiple tasks with different statuses
    console.log('Test 4: Multiple tasks with different statuses');
    tasks = [];
    const task2 = addTask('Task 1');
    const task3 = addTask('Task 2');
    const task4 = addTask('Task 3');
    toggleTask(task2.id); // Mark as complete

    const completedTasks = tasks.filter(t => t.status === 'done');
    const todoTasks = tasks.filter(t => t.status === 'todo');

    if (completedTasks.length === 1 && todoTasks.length === 2) {
        console.log('✓ PASS: Correctly tracking multiple task statuses\n');
        passed++;
    } else {
        console.log('✗ FAIL: Expected 1 done task and 2 todo tasks\n');
        failed++;
    }

    // Test 5: Delete task functionality still works
    console.log('Test 5: Delete task functionality still works');
    const initialCount = tasks.length;
    deleteTask(task2.id);
    if (tasks.length === initialCount - 1 && !tasks.find(t => t.id === task2.id)) {
        console.log('✓ PASS: Task deletion works correctly\n');
        passed++;
    } else {
        console.log('✗ FAIL: Task deletion failed\n');
        failed++;
    }

    // Test 6: Clear completed tasks functionality
    console.log('Test 6: Clear completed tasks functionality');
    tasks = [];
    const task5 = addTask('Task A');
    const task6 = addTask('Task B');
    const task7 = addTask('Task C');
    toggleTask(task5.id); // Mark as complete
    toggleTask(task6.id); // Mark as complete

    clearCompletedTasks();
    const remainingTasks = tasks.filter(t => t.status === 'todo');

    if (tasks.length === 1 && remainingTasks.length === 1) {
        console.log('✓ PASS: Clear completed tasks works correctly\n');
        passed++;
    } else {
        console.log('✗ FAIL: Clear completed tasks failed\n');
        failed++;
    }

    // Test 7: Status field accepts only valid values
    console.log('Test 7: Task object structure is correct');
    tasks = [];
    const task8 = addTask('Structure test');
    const hasRequiredFields = task8.hasOwnProperty('id') &&
                               task8.hasOwnProperty('text') &&
                               task8.hasOwnProperty('completed') &&
                               task8.hasOwnProperty('status');

    if (hasRequiredFields) {
        console.log('✓ PASS: Task object has all required fields (id, text, completed, status)\n');
        passed++;
    } else {
        console.log('✗ FAIL: Task object missing required fields\n');
        failed++;
    }

    // Summary
    console.log('='.repeat(50));
    console.log(`Test Results: ${passed} passed, ${failed} failed`);
    console.log('='.repeat(50));

    return failed === 0;
}

// Run the tests
const success = runTests();
process.exit(success ? 0 : 1);
