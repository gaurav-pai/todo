// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const tasksCount = document.getElementById('tasksCount');
const clearCompleted = document.getElementById('clearCompleted');
const emptyState = document.getElementById('emptyState');
const listViewContainer = document.getElementById('listView');
const boardViewContainer = document.getElementById('boardView');
const viewSwitcherBtns = document.querySelectorAll('.view-switcher-btn');

// Task status values
const TASK_STATUS = {
    TODO: 'todo',
    IN_PROGRESS: 'inProgress',
    DONE: 'done'
};

// View types
const VIEW_TYPES = {
    LIST: 'list',
    BOARD: 'board'
};

// Task array (in-memory, resets on refresh)
let tasks = [];

// Current view state (persisted in sessionStorage)
let currentView = sessionStorage.getItem('todoView') || VIEW_TYPES.LIST;

// Helper function to derive status from completed boolean
function getStatusFromCompleted(completed) {
    return completed ? TASK_STATUS.DONE : TASK_STATUS.TODO;
}

// Helper function to derive completed from status
function getCompletedFromStatus(status) {
    return status === TASK_STATUS.DONE;
}

// Migrate existing task to include status field
function migrateTask(task) {
    if (!task.status) {
        task.status = getStatusFromCompleted(task.completed);
    }
    return task;
}

// Initialize with some sample tasks
function initializeSampleTasks() {
    const sampleTasks = [
        { id: generateId(), text: 'Welcome to your todo list!', completed: true, status: TASK_STATUS.DONE },
        { id: generateId(), text: 'Click the checkbox to complete a task', completed: false, status: TASK_STATUS.TODO },
        { id: generateId(), text: 'Add new tasks using the input above', completed: false, status: TASK_STATUS.TODO },
    ];
    tasks = sampleTasks.map(migrateTask);
    initializeViewSwitcher();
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
        // Sync status with completed state
        task.status = getStatusFromCompleted(task.completed);
        renderTasks();
    }
}

// Update task status (used for board view drag and drop)
function updateTaskStatus(id, newStatus) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = newStatus;
        // Sync completed with status state
        task.completed = getCompletedFromStatus(newStatus);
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

// View Switcher Functions

// Initialize view switcher
function initializeViewSwitcher() {
    // Set up click handlers for view switcher buttons
    viewSwitcherBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.view;
            switchView(view);
        });
    });

    // Apply the current view
    applyView(currentView);
}

// Switch to a different view
function switchView(view) {
    if (view === currentView) return;

    currentView = view;
    sessionStorage.setItem('todoView', view);
    applyView(view);
}

// Apply the view to the UI
function applyView(view) {
    // Update button states
    viewSwitcherBtns.forEach(btn => {
        if (btn.dataset.view === view) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Toggle visibility of view containers
    if (view === VIEW_TYPES.LIST) {
        if (listViewContainer) listViewContainer.classList.add('active');
        if (boardViewContainer) boardViewContainer.classList.remove('active');
    } else if (view === VIEW_TYPES.BOARD) {
        if (listViewContainer) listViewContainer.classList.remove('active');
        if (boardViewContainer) boardViewContainer.classList.add('active');
    }
}

// Get current view
function getCurrentView() {
    return currentView;
}

// Initialize
initializeSampleTasks();

