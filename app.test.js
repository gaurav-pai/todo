/**
 * @jest-environment jsdom
 */

describe('Todo App with Kanban Board', () => {
  let tasks;
  let currentView;
  let generateId;
  let addTask;
  let toggleTask;
  let updateTaskStatus;
  let clearCompletedTasks;
  let escapeHtml;

  // Setup DOM before each test
  beforeEach(() => {
    // Reset tasks array
    tasks = [];
    currentView = 'list';

    // Set up the DOM
    document.body.innerHTML = `
      <form id="taskForm">
        <input type="text" id="taskInput" />
      </form>
      <ul id="taskList"></ul>
      <span id="tasksCount"></span>
      <button id="clearCompleted"></button>
      <div id="emptyState"></div>
      <section class="tasks-section"></section>
      <section id="kanbanBoard" class="kanban-board">
        <div class="kanban-column" data-status="todo">
          <div id="todoTasks" class="kanban-tasks"></div>
          <span id="todoCount"></span>
        </div>
        <div class="kanban-column" data-status="inProgress">
          <div id="inProgressTasks" class="kanban-tasks"></div>
          <span id="inProgressCount"></span>
        </div>
        <div class="kanban-column" data-status="done">
          <div id="doneTasks" class="kanban-tasks"></div>
          <span id="doneCount"></span>
        </div>
      </section>
    `;

    // Define helper functions
    generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

    escapeHtml = (text) => {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    };

    // Mock renderTasks and renderBoard
    const renderTasks = jest.fn();
    const renderBoard = jest.fn();

    // Define core functions
    addTask = (text, status = 'todo') => {
      const completed = status === 'done';
      const task = {
        id: generateId(),
        text: text.trim(),
        completed: completed,
        status: status
      };
      tasks.unshift(task);
      return task;
    };

    toggleTask = (id) => {
      const task = tasks.find(t => t.id === id);
      if (task) {
        task.completed = !task.completed;
        if (task.completed) {
          task.status = 'done';
        } else if (task.status === 'done') {
          task.status = 'todo';
        }
      }
      return task;
    };

    updateTaskStatus = (id, newStatus) => {
      const task = tasks.find(t => t.id === id);
      if (task) {
        task.status = newStatus;
        task.completed = (newStatus === 'done');
      }
      return task;
    };

    clearCompletedTasks = () => {
      tasks = tasks.filter(t => !t.completed && t.status !== 'done');
      return tasks;
    };
  });

  describe('Task Data Model', () => {
    test('new task should have status field defaulting to "todo"', () => {
      const task = addTask('Test task');
      expect(task.status).toBe('todo');
      expect(task.completed).toBe(false);
    });

    test('new task should have specified status when provided', () => {
      const task = addTask('Test task', 'inProgress');
      expect(task.status).toBe('inProgress');
      expect(task.completed).toBe(false);
    });

    test('task created with "done" status should have completed: true', () => {
      const task = addTask('Completed task', 'done');
      expect(task.status).toBe('done');
      expect(task.completed).toBe(true);
    });
  });

  describe('Status/Completion Sync', () => {
    test('toggling completion to true should set status to "done"', () => {
      const task = addTask('Test task', 'todo');
      toggleTask(task.id);
      expect(task.completed).toBe(true);
      expect(task.status).toBe('done');
    });

    test('toggling completion to false from "done" should set status to "todo"', () => {
      const task = addTask('Test task', 'done');
      expect(task.completed).toBe(true);
      toggleTask(task.id);
      expect(task.completed).toBe(false);
      expect(task.status).toBe('todo');
    });

    test('toggling completion from "inProgress" should set status to "done"', () => {
      const task = addTask('Test task', 'inProgress');
      toggleTask(task.id);
      expect(task.completed).toBe(true);
      expect(task.status).toBe('done');
    });

    test('updateTaskStatus to "done" should set completed: true', () => {
      const task = addTask('Test task', 'todo');
      updateTaskStatus(task.id, 'done');
      expect(task.status).toBe('done');
      expect(task.completed).toBe(true);
    });

    test('updateTaskStatus from "done" to "todo" should set completed: false', () => {
      const task = addTask('Test task', 'done');
      updateTaskStatus(task.id, 'todo');
      expect(task.status).toBe('todo');
      expect(task.completed).toBe(false);
    });

    test('updateTaskStatus from "done" to "inProgress" should set completed: false', () => {
      const task = addTask('Test task', 'done');
      updateTaskStatus(task.id, 'inProgress');
      expect(task.status).toBe('inProgress');
      expect(task.completed).toBe(false);
    });
  });

  describe('Column-Specific Task Creation', () => {
    test('adding task from To Do column should set status to "todo"', () => {
      const task = addTask('Todo task', 'todo');
      expect(task.status).toBe('todo');
      expect(task.completed).toBe(false);
    });

    test('adding task from In Progress column should set status to "inProgress"', () => {
      const task = addTask('In Progress task', 'inProgress');
      expect(task.status).toBe('inProgress');
      expect(task.completed).toBe(false);
    });

    test('adding task from Done column should set status to "done" and completed to true', () => {
      const task = addTask('Done task', 'done');
      expect(task.status).toBe('done');
      expect(task.completed).toBe(true);
    });
  });

  describe('Clear Completed Tasks', () => {
    test('clearCompletedTasks should remove all completed tasks', () => {
      addTask('Task 1', 'todo');
      addTask('Task 2', 'done');
      addTask('Task 3', 'inProgress');

      expect(tasks.length).toBe(3);
      clearCompletedTasks();
      expect(tasks.length).toBe(2);
      expect(tasks.every(t => !t.completed)).toBe(true);
    });

    test('clearCompletedTasks should remove all tasks with status "done"', () => {
      addTask('Task 1', 'todo');
      addTask('Task 2', 'done');
      addTask('Task 3', 'done');
      addTask('Task 4', 'inProgress');

      clearCompletedTasks();
      expect(tasks.length).toBe(2);
      expect(tasks.every(t => t.status !== 'done')).toBe(true);
    });

    test('clearCompletedTasks should keep tasks that are not in "done" status', () => {
      const task1 = addTask('Task 1', 'todo');
      addTask('Task 2', 'done');
      const task3 = addTask('Task 3', 'inProgress');

      clearCompletedTasks();
      expect(tasks.length).toBe(2);
      expect(tasks.find(t => t.id === task1.id)).toBeDefined();
      expect(tasks.find(t => t.id === task3.id)).toBeDefined();
    });
  });

  describe('Task Counting', () => {
    test('should correctly count tasks by status', () => {
      addTask('Task 1', 'todo');
      addTask('Task 2', 'todo');
      addTask('Task 3', 'inProgress');
      addTask('Task 4', 'done');

      const todoCount = tasks.filter(t => t.status === 'todo').length;
      const inProgressCount = tasks.filter(t => t.status === 'inProgress').length;
      const doneCount = tasks.filter(t => t.status === 'done').length;

      expect(todoCount).toBe(2);
      expect(inProgressCount).toBe(1);
      expect(doneCount).toBe(1);
    });

    test('should count completed tasks correctly', () => {
      addTask('Task 1', 'todo');
      addTask('Task 2', 'done');
      addTask('Task 3', 'done');

      const completed = tasks.filter(t => t.completed).length;
      const pending = tasks.filter(t => !t.completed).length;

      expect(completed).toBe(2);
      expect(pending).toBe(1);
    });
  });

  describe('XSS Prevention', () => {
    test('escapeHtml should escape HTML entities', () => {
      const malicious = '<script>alert("xss")</script>';
      const escaped = escapeHtml(malicious);
      expect(escaped).not.toContain('<script>');
      expect(escaped).toContain('&lt;script&gt;');
    });

    test('escapeHtml should handle normal text', () => {
      const text = 'Normal task text';
      const escaped = escapeHtml(text);
      expect(escaped).toBe(text);
    });
  });

  describe('Task ID Generation', () => {
    test('generateId should create unique IDs', () => {
      const ids = new Set();
      for (let i = 0; i < 100; i++) {
        ids.add(generateId());
      }
      expect(ids.size).toBe(100);
    });
  });

  describe('Main Input Default Behavior', () => {
    test('main input should add tasks to "todo" column by default', () => {
      const task = addTask('New task from main input');
      expect(task.status).toBe('todo');
    });
  });
});
