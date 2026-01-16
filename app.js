// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const tasksCount = document.getElementById('tasksCount');
const clearCompleted = document.getElementById('clearCompleted');
const emptyState = document.getElementById('emptyState');
const viewListBtn = document.getElementById('viewListBtn');
const viewBoardBtn = document.getElementById('viewBoardBtn');

// Task array (in-memory, resets on refresh)
let tasks = [];

// Current view state ('list' | 'board'), persisted in sessionStorage
let currentView = sessionStorage.getItem('currentView') || 'list';

// Migrate task to include status field based on completed state
function migrateTask(task) {
    if (task.status === undefined) {
        task.status = task.completed ? 'done' : 'todo';
    }
    return task;
}

// Initialize with some sample tasks
function initializeSampleTasks() {
    const sampleTasks = [
        { id: generateId(), text: 'Welcome to your todo list!', completed: true },
        { id: generateId(), text: 'Click the checkbox to complete a task', completed: false },
        { id: generateId(), text: 'Add new tasks using the input above', completed: false },
    ];
    // Apply migration to add status field
    tasks = sampleTasks.map(migrateTask);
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
        status: 'todo'
    };
    tasks.unshift(task); // Add to beginning
    renderTasks();
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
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

    // Check current view and render accordingly
    if (currentView === 'board') {
        // Show board placeholder until kanban.js is integrated
        const placeholder = document.createElement('div');
        placeholder.id = 'kanban-placeholder';
        placeholder.className = 'kanban-placeholder';
        placeholder.innerHTML = `
            <div class="placeholder-icon">▦</div>
            <p>Board view coming soon...</p>
        `;
        taskList.appendChild(placeholder);
        emptyState.classList.remove('visible');
        taskList.style.display = 'flex';
    } else {
        // List view - existing rendering logic
        tasks.forEach((task, index) => {
            const taskElement = createTaskElement(task);
            taskElement.style.animationDelay = `${index * 0.05}s`;
            taskList.appendChild(taskElement);
        });
        toggleEmptyState();
    }

    updateTaskCount();
    updateViewButtons();
}

// Update view button states
function updateViewButtons() {
    if (viewListBtn && viewBoardBtn) {
        viewListBtn.classList.toggle('active', currentView === 'list');
        viewBoardBtn.classList.toggle('active', currentView === 'board');
    }
}

// Set current view and persist to sessionStorage
function setCurrentView(view) {
    currentView = view;
    sessionStorage.setItem('currentView', view);
    renderTasks();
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

// View switcher event listeners
if (viewListBtn) {
    viewListBtn.addEventListener('click', () => setCurrentView('list'));
}
if (viewBoardBtn) {
    viewBoardBtn.addEventListener('click', () => setCurrentView('board'));
}

// Keyboard shortcut: Focus input with '/'
document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== taskInput) {
        e.preventDefault();
        taskInput.focus();
    }
});

// Initialize
initializeSampleTasks();

