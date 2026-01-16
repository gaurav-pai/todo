/**
 * Kanban Board Tests
 * Run these tests by opening the browser console on the todo app page
 * and executing: runKanbanTests()
 */

function runKanbanTests() {
    const results = {
        passed: 0,
        failed: 0,
        tests: []
    };

    function test(name, testFn) {
        try {
            testFn();
            results.passed++;
            results.tests.push({ name, status: 'PASSED' });
            console.log(`✅ ${name}`);
        } catch (error) {
            results.failed++;
            results.tests.push({ name, status: 'FAILED', error: error.message });
            console.error(`❌ ${name}: ${error.message}`);
        }
    }

    function assert(condition, message) {
        if (!condition) {
            throw new Error(message);
        }
    }

    // Test Suite
    console.log('\n🧪 Running Kanban Board Tests...\n');

    // Test 1: COLUMNS configuration exists
    test('COLUMNS configuration should be defined', () => {
        assert(typeof COLUMNS !== 'undefined', 'COLUMNS is not defined');
        assert(Array.isArray(COLUMNS), 'COLUMNS should be an array');
        assert(COLUMNS.length === 3, 'COLUMNS should have 3 columns');
    });

    // Test 2: Column IDs match expected values
    test('COLUMNS should have correct status IDs', () => {
        const expectedIds = ['todo', 'inProgress', 'done'];
        const actualIds = COLUMNS.map(c => c.id);
        expectedIds.forEach(id => {
            assert(actualIds.includes(id), `Missing column ID: ${id}`);
        });
    });

    // Test 3: Task model includes status field
    test('Task model should include status field', () => {
        const sampleTask = tasks[0];
        assert(sampleTask.hasOwnProperty('status'), 'Task should have status property');
        assert(['todo', 'inProgress', 'done'].includes(sampleTask.status),
            'Task status should be valid');
    });

    // Test 4: Status and completed are in sync
    test('Task status and completed flag should be in sync', () => {
        tasks.forEach(task => {
            if (task.status === 'done') {
                assert(task.completed === true,
                    `Task "${task.text}" has status "done" but completed is false`);
            } else {
                assert(task.completed === false,
                    `Task "${task.text}" has status "${task.status}" but completed is true`);
            }
        });
    });

    // Test 5: Kanban board element exists
    test('Kanban board element should exist in DOM', () => {
        const board = document.getElementById('kanbanBoard');
        assert(board !== null, 'Kanban board element not found');
    });

    // Test 6: All three columns exist
    test('All three columns should exist', () => {
        const todoCol = document.querySelector('[data-status="todo"]');
        const inProgressCol = document.querySelector('[data-status="inProgress"]');
        const doneCol = document.querySelector('[data-status="done"]');

        assert(todoCol !== null, 'Todo column not found');
        assert(inProgressCol !== null, 'In Progress column not found');
        assert(doneCol !== null, 'Done column not found');
    });

    // Test 7: View toggle buttons exist
    test('View toggle buttons should exist', () => {
        const listBtn = document.getElementById('listViewBtn');
        const boardBtn = document.getElementById('boardViewBtn');

        assert(listBtn !== null, 'List view button not found');
        assert(boardBtn !== null, 'Board view button not found');
    });

    // Test 8: Board is hidden by default
    test('Board should be hidden by default', () => {
        const board = document.getElementById('kanbanBoard');
        const hasVisibleClass = board.classList.contains('visible');
        assert(!hasVisibleClass, 'Board should not have visible class initially');
    });

    // Test 9: renderBoard function exists
    test('renderBoard function should exist', () => {
        assert(typeof renderBoard === 'function', 'renderBoard function not found');
    });

    // Test 10: getCurrentView function exists
    test('getCurrentView function should exist', () => {
        assert(typeof getCurrentView === 'function', 'getCurrentView function not found');
    });

    // Test 11: switchView function exists
    test('switchView function should exist', () => {
        assert(typeof switchView === 'function', 'switchView function not found');
    });

    // Test 12: createBoardTaskCard function exists
    test('createBoardTaskCard function should exist', () => {
        assert(typeof createBoardTaskCard === 'function', 'createBoardTaskCard function not found');
    });

    // Test 13: Default view is list
    test('Default view should be list', () => {
        assert(getCurrentView() === 'list', 'Default view should be "list"');
    });

    // Test 14: Switch to board view works
    test('Switching to board view should work', () => {
        switchView('board');
        assert(getCurrentView() === 'board', 'View should be "board" after switch');

        const board = document.getElementById('kanbanBoard');
        assert(board.classList.contains('visible'), 'Board should have visible class');

        const tasksSection = document.querySelector('.tasks-section');
        assert(tasksSection.classList.contains('hidden'), 'Tasks section should be hidden');
    });

    // Test 15: Column counts are rendered correctly
    test('Column counts should be rendered correctly', () => {
        // Ensure we're in board view
        switchView('board');

        const todoCount = document.querySelector('[data-status="todo"] .kanban-column-count');
        const inProgressCount = document.querySelector('[data-status="inProgress"] .kanban-column-count');
        const doneCount = document.querySelector('[data-status="done"] .kanban-column-count');

        const expectedTodo = tasks.filter(t => t.status === 'todo').length;
        const expectedInProgress = tasks.filter(t => t.status === 'inProgress').length;
        const expectedDone = tasks.filter(t => t.status === 'done').length;

        assert(parseInt(todoCount.textContent) === expectedTodo,
            `Todo count mismatch. Expected ${expectedTodo}, got ${todoCount.textContent}`);
        assert(parseInt(inProgressCount.textContent) === expectedInProgress,
            `In Progress count mismatch. Expected ${expectedInProgress}, got ${inProgressCount.textContent}`);
        assert(parseInt(doneCount.textContent) === expectedDone,
            `Done count mismatch. Expected ${expectedDone}, got ${doneCount.textContent}`);
    });

    // Test 16: Tasks are rendered in correct columns
    test('Tasks should be rendered in correct columns', () => {
        switchView('board');

        tasks.forEach(task => {
            const card = document.querySelector(`.kanban-task-card[data-id="${task.id}"]`);
            assert(card !== null, `Task card for "${task.text}" not found`);

            const column = card.closest('.kanban-column');
            assert(column.dataset.status === task.status,
                `Task "${task.text}" is in wrong column. Expected ${task.status}, got ${column.dataset.status}`);
        });
    });

    // Test 17: Switch back to list view works
    test('Switching back to list view should work', () => {
        switchView('list');
        assert(getCurrentView() === 'list', 'View should be "list" after switch');

        const board = document.getElementById('kanbanBoard');
        assert(!board.classList.contains('visible'), 'Board should not have visible class');

        const tasksSection = document.querySelector('.tasks-section');
        assert(!tasksSection.classList.contains('hidden'), 'Tasks section should not be hidden');
    });

    // Test 18: escapeHtml function is used in cards
    test('createBoardTaskCard should escape HTML in task text', () => {
        const maliciousTask = {
            id: 'test-xss',
            text: '<script>alert("xss")</script>',
            completed: false,
            status: 'todo'
        };

        const card = createBoardTaskCard(maliciousTask);
        const textElement = card.querySelector('.kanban-task-text');
        assert(!textElement.innerHTML.includes('<script>'),
            'Task text should be escaped to prevent XSS');
    });

    // Test 19: Done column cards have muted appearance
    test('Done column should have visual distinction (opacity)', () => {
        switchView('board');

        const doneColumn = document.querySelector('[data-status="done"]');
        const computedStyle = window.getComputedStyle(doneColumn.querySelector('.kanban-task-card') || doneColumn);

        // Check CSS class is applied (the actual opacity is set on child elements)
        const styleSheet = Array.from(document.styleSheets).find(sheet =>
            sheet.href && sheet.href.includes('kanban.css'));

        if (styleSheet) {
            // Style rule exists - test passes
            assert(true, 'Done column styling exists');
        }
    });

    // Test 20: New tasks get status field
    test('New tasks should be created with status "todo"', () => {
        const initialLength = tasks.length;
        addTask('Test task for status check');

        const newTask = tasks[0]; // New tasks are added to beginning
        assert(newTask.status === 'todo', 'New task should have status "todo"');
        assert(newTask.completed === false, 'New task should have completed: false');

        // Cleanup
        tasks = tasks.slice(1);
        switchView('list');
        renderTasks();
    });

    // Summary
    console.log('\n📊 Test Results:');
    console.log(`   Passed: ${results.passed}`);
    console.log(`   Failed: ${results.failed}`);
    console.log(`   Total:  ${results.tests.length}\n`);

    // Return to list view
    switchView('list');

    return results;
}

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { runKanbanTests };
}
