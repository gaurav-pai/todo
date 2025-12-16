// State Management Module
import { generateId } from './utils.js';

// Task array (in-memory, resets on refresh)
let tasks = [];

/**
 * Get all tasks
 * @returns {Array} Current tasks array
 */
export function getTasks() {
    return tasks;
}

/**
 * Initialize with sample tasks
 * @returns {Array} Sample tasks array
 */
export function initializeSampleTasks() {
    const sampleTasks = [
        { id: generateId(), text: 'Welcome to your todo list!', completed: true },
        { id: generateId(), text: 'Click the checkbox to complete a task', completed: false },
        { id: generateId(), text: 'Add new tasks using the input above', completed: false },
    ];
    tasks = sampleTasks;
    return tasks;
}

/**
 * Add a new task
 * @param {string} text - Task text
 * @returns {Object} The newly created task
 */
export function addTask(text) {
    const task = {
        id: generateId(),
        text: text.trim(),
        completed: false
    };
    tasks.unshift(task); // Add to beginning
    return task;
}

/**
 * Toggle task completion status
 * @param {string} id - Task ID
 * @returns {Object|null} Updated task or null if not found
 */
export function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        return task;
    }
    return null;
}

/**
 * Delete a task by ID
 * @param {string} id - Task ID
 */
export function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
}

/**
 * Clear all completed tasks
 */
export function clearCompletedTasks() {
    tasks = tasks.filter(t => !t.completed);
}
