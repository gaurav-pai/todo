// UI Module - DOM Manipulation and Rendering
import { escapeHtml } from './utils.js';
import { getTasks, toggleTask as toggleTaskState, deleteTask as deleteTaskState } from './state.js';

// DOM Elements
const taskList = document.getElementById('taskList');
const tasksCount = document.getElementById('tasksCount');
const emptyState = document.getElementById('emptyState');

/**
 * Update task count display
 */
export function updateTaskCount() {
    const tasks = getTasks();
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    if (total === 0) {
        tasksCount.textContent = '0 tasks';
    } else if (pending === 0) {
        tasksCount.textContent = 'All done! 🎉';
    } else {
        tasksCount.textContent = `${pending} of ${total} remaining`;
    }
}

/**
 * Toggle empty state visibility
 */
export function toggleEmptyState() {
    const tasks = getTasks();
    if (tasks.length === 0) {
        emptyState.classList.add('visible');
        taskList.style.display = 'none';
    } else {
        emptyState.classList.remove('visible');
        taskList.style.display = 'flex';
    }
}

/**
 * Handle task toggle with state update and re-render
 * @param {string} id - Task ID
 */
function handleToggleTask(id) {
    toggleTaskState(id);
    renderTasks();
}

/**
 * Handle task deletion with animation
 * @param {string} id - Task ID
 */
function handleDeleteTask(id) {
    const taskElement = document.querySelector(`[data-id="${id}"]`);
    if (taskElement) {
        taskElement.classList.add('removing');
        setTimeout(() => {
            deleteTaskState(id);
            renderTasks();
        }, 300);
    }
}

/**
 * Create task element
 * @param {Object} task - Task object
 * @returns {HTMLElement} Task list item element
 */
export function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `task-item${task.completed ? ' completed' : ''}`;
    li.dataset.id = task.id;

    li.innerHTML = `
        <label class="task-checkbox">
            <input type="checkbox" ${task.completed ? 'checked' : ''}>
            <span class="checkmark"></span>
        </label>
        <span class="task-text">${escapeHtml(task.text)}</span>
        <button class="delete-btn" aria-label="Delete task">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 6h18"></path>
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
            </svg>
        </button>
    `;

    // Event listeners
    const checkbox = li.querySelector('input[type="checkbox"]');
    checkbox.addEventListener('change', () => handleToggleTask(task.id));

    const deleteBtn = li.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => handleDeleteTask(task.id));

    return li;
}

/**
 * Render all tasks
 */
export function renderTasks() {
    const tasks = getTasks();
    taskList.innerHTML = '';

    tasks.forEach((task, index) => {
        const taskElement = createTaskElement(task);
        taskElement.style.animationDelay = `${index * 0.05}s`;
        taskList.appendChild(taskElement);
    });

    updateTaskCount();
    toggleEmptyState();
}

/**
 * Clear all completed tasks with animation
 */
export function handleClearCompleted(clearCompletedTasksState) {
    const completedElements = document.querySelectorAll('.task-item.completed');
    completedElements.forEach(el => el.classList.add('removing'));

    setTimeout(() => {
        clearCompletedTasksState();
        renderTasks();
    }, 300);
}
