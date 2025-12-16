// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const tasksCount = document.getElementById('tasksCount');
const clearCompleted = document.getElementById('clearCompleted');
const emptyState = document.getElementById('emptyState');
const listViewBtn = document.getElementById('listViewBtn');
const boardViewBtn = document.getElementById('boardViewBtn');
const taskListContainer = document.getElementById('taskListContainer');
const kanbanBoardContainer = document.getElementById('kanbanBoardContainer');

// Task array (in-memory, resets on refresh)
let tasks = [];

// View state management
let currentView = 'list'; // 'list' or 'board'

// Initialize with some sample tasks
function initializeSampleTasks() {
    const sampleTasks = [
        { id: generateId(), text: 'Welcome to your todo list!', completed: true, status: 'done' },
        { id: generateId(), text: 'Click the checkbox to complete a task', completed: false, status: 'todo' },
        { id: generateId(), text: 'Add new tasks using the input above', completed: false, status: 'todo' },
    ];
    tasks = sampleTasks;
    renderTasks();
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Synchronize status and completed fields
// This ensures two-way data consistency between the fields
function syncTaskState(task, changedField, newValue) {
    if (changedField === 'status') {
        // status changed: update completed accordingly
        task.status = newValue;
        task.completed = (newValue === 'done');
    } else if (changedField === 'completed') {
        // completed changed: update status accordingly
        task.completed = newValue;
        task.status = newValue ? 'done' : 'todo';
    }
}

// Add a new task
function addTask(text) {
    const task = {
        id: generateId(),
        text: text.trim(),
        completed: false,
        status: 'todo'
    };
    tasks.unshift(task); // Add to beginning
    renderTasks();
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        // Handle backward compatibility: if task doesn't have status, infer from completed
        if (!task.status) {
            task.status = task.completed ? 'done' : 'todo';
        }

        // Toggle completed and sync status
        const newCompletedValue = !task.completed;
        syncTaskState(task, 'completed', newCompletedValue);
        renderTasks();
    }
}

// Delete a task
function deleteTask(id) {
    const taskElement = document.querySelector(`[data-id="${id}"]`);
    if (taskElement) {
        taskElement.classList.add('removing');
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            renderTasks();
        }, 300);
    }
}

// Clear all completed tasks
function clearCompletedTasks() {
    const completedElements = document.querySelectorAll('.task-item.completed');
    completedElements.forEach(el => el.classList.add('removing'));
    
    setTimeout(() => {
        tasks = tasks.filter(t => !t.completed);
        renderTasks();
    }, 300);
}

// Update task count display
function updateTaskCount() {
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

// Toggle empty state visibility
function toggleEmptyState() {
    if (tasks.length === 0) {
        emptyState.classList.add('visible');
        taskList.style.display = 'none';
    } else {
        emptyState.classList.remove('visible');
        taskList.style.display = 'flex';
    }
}

// Create task element
function createTaskElement(task) {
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
    checkbox.addEventListener('change', () => toggleTask(task.id));
    
    const deleteBtn = li.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    
    return li;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Render all tasks
function renderTasks() {
    taskList.innerHTML = '';

    tasks.forEach((task, index) => {
        const taskElement = createTaskElement(task);
        taskElement.style.animationDelay = `${index * 0.05}s`;
        taskList.appendChild(taskElement);
    });

    updateTaskCount();
    toggleEmptyState();
}

// Switch between list and board views
function switchView(view) {
    if (view !== 'list' && view !== 'board') {
        console.error('Invalid view:', view);
        return;
    }

    currentView = view;

    // Update button states
    if (view === 'list') {
        listViewBtn.classList.add('active');
        boardViewBtn.classList.remove('active');
        taskListContainer.style.display = 'block';
        kanbanBoardContainer.style.display = 'none';
    } else {
        listViewBtn.classList.remove('active');
        boardViewBtn.classList.add('active');
        taskListContainer.style.display = 'none';
        kanbanBoardContainer.style.display = 'block';
    }

    // Save to localStorage
    localStorage.setItem('todoViewMode', view);
}

// Load view mode from localStorage
function loadViewMode() {
    const savedView = localStorage.getItem('todoViewMode');

    // Default to 'list' if no saved view or invalid value
    if (savedView === 'board') {
        switchView('board');
    } else {
        switchView('list');
    }
}

// Event Listeners
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (text) {
        addTask(text);
        taskInput.value = '';
        taskInput.focus();
    }
});

clearCompleted.addEventListener('click', clearCompletedTasks);

// View toggle buttons
listViewBtn.addEventListener('click', () => switchView('list'));
boardViewBtn.addEventListener('click', () => switchView('board'));

// Keyboard shortcut: Focus input with '/'
document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== taskInput) {
        e.preventDefault();
        taskInput.focus();
    }
});

// Initialize
loadViewMode(); // Load saved view preference first
initializeSampleTasks();

