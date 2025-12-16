// Main Application Entry Point
import { addTask, initializeSampleTasks, clearCompletedTasks } from './state.js';
import { renderTasks, handleClearCompleted } from './ui.js';

// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const clearCompleted = document.getElementById('clearCompleted');

/**
 * Initialize application
 */
function init() {
    // Initialize with sample tasks
    initializeSampleTasks();
    renderTasks();

    // Setup event listeners
    setupEventListeners();
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Task form submission
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = taskInput.value.trim();
        if (text) {
            addTask(text);
            renderTasks();
            taskInput.value = '';
            taskInput.focus();
        }
    });

    // Clear completed tasks
    clearCompleted.addEventListener('click', () => {
        handleClearCompleted(clearCompletedTasks);
    });

    // Keyboard shortcut: Focus input with '/'
    document.addEventListener('keydown', (e) => {
        if (e.key === '/' && document.activeElement !== taskInput) {
            e.preventDefault();
            taskInput.focus();
        }
    });
}

// Initialize application when DOM is ready
init();
