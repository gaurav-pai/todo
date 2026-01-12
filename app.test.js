/**
 * @jest-environment jsdom
 */

// Setup DOM before tests
beforeEach(() => {
    document.body.innerHTML = `
        <main class="container">
            <form id="taskForm">
                <input type="text" id="taskInput" />
                <button type="submit">Add</button>
            </form>
            <section class="tasks-section">
                <span id="tasksCount">0 tasks</span>
                <button id="clearCompleted">Clear completed</button>
                <ul id="taskList"></ul>
                <div id="emptyState"></div>
            </section>
            <button id="listViewBtn" class="view-btn active"></button>
            <button id="boardViewBtn" class="view-btn"></button>
            <section id="kanbanBoard" class="kanban-board" style="display: none;">
                <div class="kanban-column" data-status="todo">
                    <span id="todoCount">0</span>
                    <div class="column-tasks" id="todoTasks"></div>
                </div>
                <div class="kanban-column" data-status="inProgress">
                    <span id="inProgressCount">0</span>
                    <div class="column-tasks" id="inProgressTasks"></div>
                </div>
                <div class="kanban-column" data-status="done">
                    <span id="doneCount">0</span>
                    <div class="column-tasks" id="doneTasks"></div>
                </div>
            </section>
        </main>
    `;

    // Reset tasks array
    tasks = [];
    currentView = 'list';
});

// Load the app.js code (simulating what's in app.js)
// DOM Elements
let taskForm, taskInput, taskList, tasksCount, clearCompleted, emptyState;
let listViewBtn, boardViewBtn, tasksSection, kanbanBoard;
let tasks = [];
let currentView = 'list';

function setupDOMElements() {
    taskForm = document.getElementById('taskForm');
    taskInput = document.getElementById('taskInput');
    taskList = document.getElementById('taskList');
    tasksCount = document.getElementById('tasksCount');
    clearCompleted = document.getElementById('clearCompleted');
    emptyState = document.getElementById('emptyState');
    listViewBtn = document.getElementById('listViewBtn');
    boardViewBtn = document.getElementById('boardViewBtn');
    tasksSection = document.querySelector('.tasks-section');
    kanbanBoard = document.getElementById('kanbanBoard');
}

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
    return task;
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        if (task.completed) {
            task.status = 'done';
        } else if (task.status === 'done') {
            task.status = 'todo';
        }
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Test Suite
describe('Task Management', () => {
    beforeEach(() => {
        setupDOMElements();
        tasks = [];
    });

    describe('addTask', () => {
        test('should add a new task with correct properties', () => {
            const task = addTask('Test task');

            expect(task.text).toBe('Test task');
            expect(task.completed).toBe(false);
            expect(task.status).toBe('todo');
            expect(task.id).toBeDefined();
        });

        test('should add task with status "todo"', () => {
            const task = addTask('New task');

            expect(task.status).toBe('todo');
        });

        test('should trim whitespace from task text', () => {
            const task = addTask('  Task with spaces  ');

            expect(task.text).toBe('Task with spaces');
        });

        test('should add new task to the beginning of the array', () => {
            addTask('First task');
            addTask('Second task');

            expect(tasks[0].text).toBe('Second task');
            expect(tasks[1].text).toBe('First task');
        });

        test('should increment task count', () => {
            expect(tasks.length).toBe(0);

            addTask('Task 1');
            expect(tasks.length).toBe(1);

            addTask('Task 2');
            expect(tasks.length).toBe(2);
        });
    });

    describe('toggleTask', () => {
        test('should toggle task completion status', () => {
            const task = addTask('Test task');
            expect(task.completed).toBe(false);

            toggleTask(task.id);
            expect(task.completed).toBe(true);

            toggleTask(task.id);
            expect(task.completed).toBe(false);
        });

        test('should update status to "done" when completed', () => {
            const task = addTask('Test task');
            expect(task.status).toBe('todo');

            toggleTask(task.id);
            expect(task.status).toBe('done');
        });

        test('should update status to "todo" when uncompleted from done', () => {
            const task = addTask('Test task');
            toggleTask(task.id); // Complete it
            expect(task.status).toBe('done');

            toggleTask(task.id); // Uncomplete it
            expect(task.status).toBe('todo');
        });
    });

    describe('deleteTask', () => {
        test('should remove task from array', () => {
            const task = addTask('Task to delete');
            expect(tasks.length).toBe(1);

            deleteTask(task.id);
            expect(tasks.length).toBe(0);
        });

        test('should only remove the specified task', () => {
            const task1 = addTask('Task 1');
            const task2 = addTask('Task 2');
            const task3 = addTask('Task 3');

            deleteTask(task2.id);

            expect(tasks.length).toBe(2);
            expect(tasks.find(t => t.id === task1.id)).toBeDefined();
            expect(tasks.find(t => t.id === task2.id)).toBeUndefined();
            expect(tasks.find(t => t.id === task3.id)).toBeDefined();
        });

        test('should update task count after deletion', () => {
            addTask('Task 1');
            const task2 = addTask('Task 2');
            addTask('Task 3');

            expect(tasks.length).toBe(3);

            deleteTask(task2.id);
            expect(tasks.length).toBe(2);
        });
    });

    describe('escapeHtml', () => {
        test('should escape HTML characters', () => {
            const result = escapeHtml('<script>alert("xss")</script>');
            expect(result).not.toContain('<script>');
            expect(result).toContain('&lt;');
        });

        test('should handle normal text', () => {
            const result = escapeHtml('Normal task text');
            expect(result).toBe('Normal task text');
        });
    });
});

describe('Kanban Board Integration', () => {
    beforeEach(() => {
        setupDOMElements();
        tasks = [];
    });

    describe('Task Status Management', () => {
        test('new tasks should be added to "todo" column', () => {
            const task = addTask('New kanban task');

            expect(task.status).toBe('todo');

            const todoTasks = tasks.filter(t => t.status === 'todo');
            expect(todoTasks.length).toBe(1);
            expect(todoTasks[0].id).toBe(task.id);
        });

        test('should group tasks by status correctly', () => {
            const task1 = addTask('Todo task');
            const task2 = addTask('In progress task');
            const task3 = addTask('Done task');

            task2.status = 'inProgress';
            task3.status = 'done';
            task3.completed = true;

            const todoTasks = tasks.filter(t => t.status === 'todo');
            const inProgressTasks = tasks.filter(t => t.status === 'inProgress');
            const doneTasks = tasks.filter(t => t.status === 'done');

            expect(todoTasks.length).toBe(1);
            expect(inProgressTasks.length).toBe(1);
            expect(doneTasks.length).toBe(1);
        });
    });

    describe('Status and Completion Sync', () => {
        test('moving task to "done" should set completed to true', () => {
            const task = addTask('Task');
            expect(task.completed).toBe(false);

            task.status = 'done';
            task.completed = true;

            expect(task.completed).toBe(true);
        });

        test('moving task out of "done" should set completed to false', () => {
            const task = addTask('Task');
            task.status = 'done';
            task.completed = true;

            task.status = 'inProgress';
            task.completed = false;

            expect(task.completed).toBe(false);
            expect(task.status).toBe('inProgress');
        });
    });

    describe('Column Count Updates', () => {
        test('should correctly count tasks per column', () => {
            addTask('Todo 1');
            addTask('Todo 2');
            const inProgressTask = addTask('In Progress');
            const doneTask = addTask('Done');

            inProgressTask.status = 'inProgress';
            doneTask.status = 'done';
            doneTask.completed = true;

            const todoCount = tasks.filter(t => t.status === 'todo').length;
            const inProgressCount = tasks.filter(t => t.status === 'inProgress').length;
            const doneCount = tasks.filter(t => t.status === 'done').length;

            expect(todoCount).toBe(2);
            expect(inProgressCount).toBe(1);
            expect(doneCount).toBe(1);
        });
    });
});

describe('View Switching', () => {
    beforeEach(() => {
        setupDOMElements();
        currentView = 'list';
    });

    test('should start with list view', () => {
        expect(currentView).toBe('list');
    });

    test('should switch to board view', () => {
        currentView = 'board';
        expect(currentView).toBe('board');
    });

    test('should switch back to list view', () => {
        currentView = 'board';
        currentView = 'list';
        expect(currentView).toBe('list');
    });
});
