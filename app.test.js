/**
 * Unit tests for the Todo App - Task Data Model and View Switcher
 *
 * These tests can be run in the browser console or with a test runner like Jest
 * To run in browser: Open the app in browser and paste this in the console
 */

// Test helper function
function runTests() {
    const results = [];
    let passed = 0;
    let failed = 0;

    function test(name, fn) {
        try {
            fn();
            results.push({ name, status: 'PASS' });
            passed++;
        } catch (error) {
            results.push({ name, status: 'FAIL', error: error.message });
            failed++;
        }
    }

    function assertEqual(actual, expected, message) {
        if (actual !== expected) {
            throw new Error(`${message || 'Assertion failed'}: expected ${expected}, got ${actual}`);
        }
    }

    function assertTrue(value, message) {
        if (!value) {
            throw new Error(message || 'Expected true but got false');
        }
    }

    // Test 1: TASK_STATUS constants exist
    test('TASK_STATUS constants are defined', () => {
        assertEqual(TASK_STATUS.TODO, 'todo', 'TODO status');
        assertEqual(TASK_STATUS.IN_PROGRESS, 'inProgress', 'IN_PROGRESS status');
        assertEqual(TASK_STATUS.DONE, 'done', 'DONE status');
    });

    // Test 2: VIEW_TYPES constants exist
    test('VIEW_TYPES constants are defined', () => {
        assertEqual(VIEW_TYPES.LIST, 'list', 'LIST view type');
        assertEqual(VIEW_TYPES.BOARD, 'board', 'BOARD view type');
    });

    // Test 3: getStatusFromCompleted function works correctly
    test('getStatusFromCompleted returns correct status', () => {
        assertEqual(getStatusFromCompleted(true), TASK_STATUS.DONE, 'completed=true should return DONE');
        assertEqual(getStatusFromCompleted(false), TASK_STATUS.TODO, 'completed=false should return TODO');
    });

    // Test 4: getCompletedFromStatus function works correctly
    test('getCompletedFromStatus returns correct completed value', () => {
        assertEqual(getCompletedFromStatus(TASK_STATUS.DONE), true, 'DONE status should return true');
        assertEqual(getCompletedFromStatus(TASK_STATUS.TODO), false, 'TODO status should return false');
        assertEqual(getCompletedFromStatus(TASK_STATUS.IN_PROGRESS), false, 'IN_PROGRESS status should return false');
    });

    // Test 5: migrateTask adds status to task without status
    test('migrateTask adds status field to task without status', () => {
        const taskWithoutStatus = { id: '123', text: 'Test', completed: false };
        const migratedTask = migrateTask(taskWithoutStatus);
        assertEqual(migratedTask.status, TASK_STATUS.TODO, 'Migrated task should have status');
    });

    // Test 6: migrateTask preserves existing status
    test('migrateTask preserves existing status', () => {
        const taskWithStatus = { id: '123', text: 'Test', completed: false, status: TASK_STATUS.IN_PROGRESS };
        const migratedTask = migrateTask(taskWithStatus);
        assertEqual(migratedTask.status, TASK_STATUS.IN_PROGRESS, 'Existing status should be preserved');
    });

    // Test 7: Sample tasks have status field
    test('Sample tasks include status field', () => {
        const sampleTask = tasks[0];
        assertTrue(sampleTask.status !== undefined, 'Task should have status field');
        assertTrue(
            [TASK_STATUS.TODO, TASK_STATUS.IN_PROGRESS, TASK_STATUS.DONE].includes(sampleTask.status),
            'Status should be a valid value'
        );
    });

    // Test 8: New task has correct default values
    test('addTask creates task with correct defaults', () => {
        const initialLength = tasks.length;
        addTask('Test task');
        const newTask = tasks[0];
        assertEqual(newTask.text, 'Test task', 'Task text should match');
        assertEqual(newTask.completed, false, 'New task should not be completed');
        assertEqual(newTask.status, TASK_STATUS.TODO, 'New task should have TODO status');
        // Clean up
        tasks.shift();
        renderTasks();
    });

    // Test 9: toggleTask syncs status with completed
    test('toggleTask syncs status with completed', () => {
        const taskToToggle = tasks.find(t => !t.completed);
        if (taskToToggle) {
            const originalCompleted = taskToToggle.completed;
            const originalStatus = taskToToggle.status;
            toggleTask(taskToToggle.id);
            assertEqual(taskToToggle.completed, !originalCompleted, 'Completed should be toggled');
            assertEqual(
                taskToToggle.status,
                taskToToggle.completed ? TASK_STATUS.DONE : TASK_STATUS.TODO,
                'Status should sync with completed'
            );
            // Restore original state
            toggleTask(taskToToggle.id);
        }
    });

    // Test 10: updateTaskStatus syncs completed with status
    test('updateTaskStatus syncs completed with status', () => {
        const taskToUpdate = tasks[0];
        const originalStatus = taskToUpdate.status;
        updateTaskStatus(taskToUpdate.id, TASK_STATUS.IN_PROGRESS);
        assertEqual(taskToUpdate.status, TASK_STATUS.IN_PROGRESS, 'Status should be updated');
        assertEqual(taskToUpdate.completed, false, 'Completed should be false for IN_PROGRESS');
        // Test DONE status
        updateTaskStatus(taskToUpdate.id, TASK_STATUS.DONE);
        assertEqual(taskToUpdate.completed, true, 'Completed should be true for DONE status');
        // Restore original state
        updateTaskStatus(taskToUpdate.id, originalStatus);
    });

    // Test 11: getCurrentView returns current view
    test('getCurrentView returns the current view', () => {
        const view = getCurrentView();
        assertTrue(
            view === VIEW_TYPES.LIST || view === VIEW_TYPES.BOARD,
            'Current view should be LIST or BOARD'
        );
    });

    // Test 12: View containers exist in DOM
    test('View containers exist in DOM', () => {
        const listView = document.getElementById('listView');
        const boardView = document.getElementById('boardView');
        assertTrue(listView !== null, 'List view container should exist');
        assertTrue(boardView !== null, 'Board view container should exist');
    });

    // Test 13: View switcher buttons exist
    test('View switcher buttons exist', () => {
        const buttons = document.querySelectorAll('.view-switcher-btn');
        assertEqual(buttons.length, 2, 'Should have 2 view switcher buttons');
    });

    // Test 14: switchView updates sessionStorage
    test('switchView updates sessionStorage', () => {
        const originalView = sessionStorage.getItem('todoView');
        switchView(VIEW_TYPES.BOARD);
        assertEqual(sessionStorage.getItem('todoView'), VIEW_TYPES.BOARD, 'Session storage should be updated');
        // Restore original state
        switchView(originalView || VIEW_TYPES.LIST);
    });

    // Print results
    console.log('\n=== Test Results ===\n');
    results.forEach(result => {
        if (result.status === 'PASS') {
            console.log(`✅ ${result.name}`);
        } else {
            console.log(`❌ ${result.name}: ${result.error}`);
        }
    });
    console.log(`\n${passed} passed, ${failed} failed\n`);

    return { passed, failed, results };
}

// Run tests if in browser environment
if (typeof window !== 'undefined' && typeof tasks !== 'undefined') {
    console.log('Running tests...');
    runTests();
}

// Export for potential use in testing frameworks
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { runTests };
}
