// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const tasksCount = document.getElementById('tasksCount');
const clearCompleted = document.getElementById('clearCompleted');
const emptyState = document.getElementById('emptyState');

// Valid status values for tasks
const TASK_STATUS = {
    TODO: 'todo',
    IN_PROGRESS: 'inProgress',
    DONE: 'done'
};

// Valid view types
const VIEW_TYPES = {
    LIST: 'list',
    BOARD: 'board'
};

// Session storage key for view preference
const VIEW_STORAGE_KEY = 'viewPreference';

// Task array (in-memory, resets on refresh)
let tasks = [];

// Current view state (default to 'list', restore from session if available)
let currentView = sessionStorage.getItem(VIEW_STORAGE_KEY) || VIEW_TYPES.LIST;

// Initialize with some sample tasks
function initializeSampleTasks() {
    const sampleTasks = [
        { id: generateId(), text: 'Welcome to your todo list!', completed: true, status: TASK_STATUS.DONE },
        { id: generateId(), text: 'Click the checkbox to complete a task', completed: false, status: TASK_STATUS.TODO },
        { id: generateId(), text: 'Add new tasks using the input above', completed: false, status: TASK_STATUS.TODO },
    ];
    tasks = sampleTasks;
    renderTasks();
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Add a new task
function addTask(text) {
    const task = {
        id: generateId(),
        text: text.trim(),
        completed: false,
        status: TASK_STATUS.TODO
    };
    tasks.unshift(task); // Add to beginning
    renderTasks();
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        // Synchronize status with completed state
        // When toggling to completed: status becomes 'done'
        // When toggling to not completed: status reverts to 'todo'
        task.status = task.completed ? TASK_STATUS.DONE : TASK_STATUS.TODO;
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

// Update a task's status (for Kanban board interactions)
// This maintains synchronization between status and completed fields
function updateTaskStatus(id, newStatus) {
    const task = tasks.find(t => t.id === id);
    if (task && Object.values(TASK_STATUS).includes(newStatus)) {
        task.status = newStatus;
        // Synchronize completed field based on status
        // Moving to 'done' sets completed to true
        // Moving out of 'done' sets completed to false
        task.completed = newStatus === TASK_STATUS.DONE;
        renderTasks();
    }
}

// Switch between list and board views
function switchView(viewName) {
    // Validate the view name
    if (!Object.values(VIEW_TYPES).includes(viewName)) {
        console.warn(`Invalid view name: ${viewName}. Must be one of: ${Object.values(VIEW_TYPES).join(', ')}`);
        return;
    }

    // Update current view state
    currentView = viewName;

    // Persist to session storage
    sessionStorage.setItem(VIEW_STORAGE_KEY, viewName);

    // Update body data attribute for CSS styling
    document.body.dataset.view = viewName;

    // Trigger re-render
    renderTasks();
}

// Get the current view
function getCurrentView() {
    return currentView;
}

// Render all tasks
function renderTasks() {
    // For now, only render list view
    // Board view rendering will be handled by kanban.js (DRAFT-002)
    if (currentView === VIEW_TYPES.LIST) {
        renderListView();
    }
    // Board view rendering is deferred to kanban.js module

    updateTaskCount();
    toggleEmptyState();
}

// Render the list view
function renderListView() {
    taskList.innerHTML = '';

    tasks.forEach((task, index) => {
        const taskElement = createTaskElement(task);
        taskElement.style.animationDelay = `${index * 0.05}s`;
        taskList.appendChild(taskElement);
    });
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

// Keyboard shortcut: Focus input with '/'
document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== taskInput) {
        e.preventDefault();
        taskInput.focus();
    }
});

// Initialize view state
function initializeViewState() {
    // Set the initial view data attribute on the body
    document.body.dataset.view = currentView;
}

// Initialize
initializeViewState();
initializeSampleTasks();

