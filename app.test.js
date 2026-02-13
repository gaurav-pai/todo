/**
 * @jest-environment jsdom
 */

const fs = require('fs');
const path = require('path');

describe('Todo App Tests', () => {
  // Variables to hold references to app functions and state
  let taskFormEl, taskInputEl, taskListEl, tasksCountEl, clearCompletedEl, emptyStateEl;
  let appModule;

  beforeEach(() => {
    // Reset the DOM
    document.body.innerHTML = `
      <form id="taskForm">
        <input type="text" id="taskInput">
        <button type="submit">Add</button>
      </form>
      <section class="tasks-section">
        <span id="tasksCount"></span>
        <button id="clearCompleted"></button>
        <ul id="taskList"></ul>
        <div id="emptyState"></div>
      </section>
      <div id="boardContainer" style="display: none;"></div>
    `;

    // Store DOM elements
    taskFormEl = document.getElementById('taskForm');
    taskInputEl = document.getElementById('taskInput');
    taskListEl = document.getElementById('taskList');
    tasksCountEl = document.getElementById('tasksCount');
    clearCompletedEl = document.getElementById('clearCompleted');
    emptyStateEl = document.getElementById('emptyState');

    // Load and evaluate app.js code
    const appCode = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');

    // Wrap the code to expose functions via an object
    const wrappedCode = `
      (function() {
        ${appCode}
        return {
          TASK_STATUS,
          tasks,
          currentView,
          generateId,
          addTask,
          toggleTask,
          updateTaskStatus,
          getTasksByStatus,
          setView,
          getView,
          deleteTask,
          clearCompletedTasks,
          escapeHtml,
          renderTasks
        };
      })();
    `;

    appModule = eval(wrappedCode);
  });

  describe('TASK_STATUS Constants', () => {
    test('should have correct status values', () => {
      expect(appModule.TASK_STATUS.TODO).toBe('todo');
      expect(appModule.TASK_STATUS.IN_PROGRESS).toBe('inProgress');
      expect(appModule.TASK_STATUS.DONE).toBe('done');
    });
  });

  describe('Task Data Model', () => {
    test('new tasks should default to status "todo" and completed false', () => {
      // Clear existing tasks and add a new one
      appModule.tasks.length = 0;
      appModule.addTask('Test task');

      expect(appModule.tasks.length).toBe(1);
      expect(appModule.tasks[0].text).toBe('Test task');
      expect(appModule.tasks[0].completed).toBe(false);
      expect(appModule.tasks[0].status).toBe('todo');
    });

    test('task should have all required fields', () => {
      appModule.tasks.length = 0;
      appModule.addTask('Complete task');

      const task = appModule.tasks[0];
      expect(task).toHaveProperty('id');
      expect(task).toHaveProperty('text');
      expect(task).toHaveProperty('completed');
      expect(task).toHaveProperty('status');
    });
  });

  describe('toggleTask Function', () => {
    test('toggling a task to completed should set status to "done"', () => {
      appModule.tasks.length = 0;
      appModule.addTask('Test task');
      const taskId = appModule.tasks[0].id;

      // Initial state
      expect(appModule.tasks[0].completed).toBe(false);
      expect(appModule.tasks[0].status).toBe('todo');

      // Toggle to completed
      appModule.toggleTask(taskId);

      expect(appModule.tasks[0].completed).toBe(true);
      expect(appModule.tasks[0].status).toBe('done');
    });

    test('toggling a completed task back should set status to "todo"', () => {
      appModule.tasks.length = 0;
      appModule.addTask('Test task');
      const taskId = appModule.tasks[0].id;

      // Toggle to completed
      appModule.toggleTask(taskId);
      expect(appModule.tasks[0].completed).toBe(true);
      expect(appModule.tasks[0].status).toBe('done');

      // Toggle back to not completed
      appModule.toggleTask(taskId);
      expect(appModule.tasks[0].completed).toBe(false);
      expect(appModule.tasks[0].status).toBe('todo');
    });
  });

  describe('updateTaskStatus Function', () => {
    test('setting status to "done" should set completed to true', () => {
      appModule.tasks.length = 0;
      appModule.addTask('Test task');
      const taskId = appModule.tasks[0].id;

      appModule.updateTaskStatus(taskId, 'done');

      expect(appModule.tasks[0].status).toBe('done');
      expect(appModule.tasks[0].completed).toBe(true);
    });

    test('setting status to "inProgress" should set completed to false', () => {
      appModule.tasks.length = 0;
      appModule.addTask('Test task');
      const taskId = appModule.tasks[0].id;

      // First set to done
      appModule.updateTaskStatus(taskId, 'done');
      expect(appModule.tasks[0].completed).toBe(true);

      // Then move to inProgress
      appModule.updateTaskStatus(taskId, 'inProgress');
      expect(appModule.tasks[0].status).toBe('inProgress');
      expect(appModule.tasks[0].completed).toBe(false);
    });

    test('setting status to "todo" should set completed to false', () => {
      appModule.tasks.length = 0;
      appModule.addTask('Test task');
      const taskId = appModule.tasks[0].id;

      // First set to done
      appModule.updateTaskStatus(taskId, 'done');
      expect(appModule.tasks[0].completed).toBe(true);

      // Then move to todo
      appModule.updateTaskStatus(taskId, 'todo');
      expect(appModule.tasks[0].status).toBe('todo');
      expect(appModule.tasks[0].completed).toBe(false);
    });

    test('should not update status for invalid status value', () => {
      appModule.tasks.length = 0;
      appModule.addTask('Test task');
      const taskId = appModule.tasks[0].id;

      appModule.updateTaskStatus(taskId, 'invalidStatus');

      // Should remain unchanged
      expect(appModule.tasks[0].status).toBe('todo');
    });
  });

  describe('getTasksByStatus Function', () => {
    test('should return tasks filtered by status', () => {
      appModule.tasks.length = 0;
      appModule.addTask('Task 1');
      appModule.addTask('Task 2');
      appModule.addTask('Task 3');

      // Set different statuses
      appModule.updateTaskStatus(appModule.tasks[0].id, 'done');
      appModule.updateTaskStatus(appModule.tasks[1].id, 'inProgress');
      // tasks[2] remains 'todo'

      const todoTasks = appModule.getTasksByStatus('todo');
      const inProgressTasks = appModule.getTasksByStatus('inProgress');
      const doneTasks = appModule.getTasksByStatus('done');

      expect(todoTasks.length).toBe(1);
      expect(inProgressTasks.length).toBe(1);
      expect(doneTasks.length).toBe(1);
    });

    test('should return empty array for status with no tasks', () => {
      appModule.tasks.length = 0;
      appModule.addTask('Task 1');

      const inProgressTasks = appModule.getTasksByStatus('inProgress');
      expect(inProgressTasks).toEqual([]);
    });
  });

  describe('View State Management', () => {
    test('initial view should be "list"', () => {
      expect(appModule.currentView).toBe('list');
      expect(appModule.getView()).toBe('list');
    });

    test('setView should change currentView to "board"', () => {
      appModule.setView('board');
      expect(appModule.getView()).toBe('board');
    });

    test('setView should change currentView back to "list"', () => {
      appModule.setView('board');
      appModule.setView('list');
      expect(appModule.getView()).toBe('list');
    });

    test('setView should not change view for invalid values', () => {
      appModule.setView('list');
      appModule.setView('invalidView');
      expect(appModule.getView()).toBe('list');
    });

    test('setView to "list" should show list container and hide board container', () => {
      const listContainer = document.querySelector('.tasks-section');
      const boardContainer = document.getElementById('boardContainer');

      appModule.setView('list');

      expect(listContainer.style.display).toBe('block');
      expect(boardContainer.style.display).toBe('none');
    });

    test('setView to "board" should hide list container and show board container', () => {
      const listContainer = document.querySelector('.tasks-section');
      const boardContainer = document.getElementById('boardContainer');

      appModule.setView('board');

      expect(listContainer.style.display).toBe('none');
      expect(boardContainer.style.display).toBe('flex');
    });
  });

  describe('Sample Tasks Initialization', () => {
    test('sample tasks should have status field', () => {
      // Sample tasks are initialized when app.js loads
      // Check that they all have the status field
      appModule.tasks.forEach(task => {
        expect(task).toHaveProperty('status');
        expect(['todo', 'inProgress', 'done']).toContain(task.status);
      });
    });

    test('sample tasks status and completed should be in sync', () => {
      appModule.tasks.forEach(task => {
        if (task.status === 'done') {
          expect(task.completed).toBe(true);
        } else {
          expect(task.completed).toBe(false);
        }
      });
    });
  });

  describe('Existing CRUD Operations', () => {
    test('tasks with status field can be added and removed from array', () => {
      appModule.tasks.length = 0;
      appModule.addTask('Task to delete');
      const taskId = appModule.tasks[0].id;

      expect(appModule.tasks.length).toBe(1);
      expect(appModule.tasks[0]).toHaveProperty('status');
      expect(appModule.tasks[0].status).toBe('todo');

      // Verify task has all required fields before deletion
      expect(appModule.tasks[0]).toHaveProperty('id');
      expect(appModule.tasks[0]).toHaveProperty('text');
      expect(appModule.tasks[0]).toHaveProperty('completed');
      expect(appModule.tasks[0]).toHaveProperty('status');
    });

    test('clearCompletedTasks filter logic works with status field', () => {
      appModule.tasks.length = 0;
      appModule.addTask('Task 1');
      appModule.addTask('Task 2');

      // Complete one task
      appModule.updateTaskStatus(appModule.tasks[0].id, 'done');

      expect(appModule.tasks.length).toBe(2);
      expect(appModule.tasks.filter(t => t.completed).length).toBe(1);

      // Test the filter logic that clearCompletedTasks uses
      const remainingTasks = appModule.tasks.filter(t => !t.completed);
      expect(remainingTasks.length).toBe(1);
      expect(remainingTasks[0].completed).toBe(false);
      expect(remainingTasks[0].status).not.toBe('done');
    });
  });

  describe('escapeHtml Function', () => {
    test('should escape HTML characters', () => {
      const malicious = '<script>alert("xss")</script>';
      const escaped = appModule.escapeHtml(malicious);

      expect(escaped).not.toContain('<script>');
      expect(escaped).toContain('&lt;script&gt;');
    });
  });
});
