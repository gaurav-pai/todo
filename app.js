// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const tasksCount = document.getElementById('tasksCount');
const clearCompleted = document.getElementById('clearCompleted');
const emptyState = document.getElementById('emptyState');

// Task array (in-memory, resets on refresh)
let tasks = [];

// Current view state: 'list' or 'board'
let currentView = 'list';

// Initialize with some sample tasks
function initializeSampleTasks() {
    const sampleTasks = [
        { id: generateId(), text: 'Welcome to your todo list!', completed: true, status: 'done' },
        { id: generateId(), text: 'Click the checkbox to complete a task', completed: false, status: 'inProgress' },
        { id: generateId(), text: 'Add new tasks using the input above', completed: false, status: 'todo' },
    ];
    tasks = sampleTasks;
    renderTasks();
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Add a new task (status defaults to 'todo')
function addTask(text, status = 'todo') {
    const completed = status === 'done';
    const task = {
        id: generateId(),
        text: text.trim(),
        completed: completed,
        status: status
    };
    tasks.unshift(task); // Add to beginning
    renderTasks();
    if (currentView === 'board') {
        renderBoard();
    }
}

// Toggle task completion (syncs with status)
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        // Sync status with completed state
        if (task.completed) {
            task.status = 'done';
        } else if (task.status === 'done') {
            task.status = 'todo';
        }
        renderTasks();
        if (currentView === 'board') {
            renderBoard();
        }
    }
}

// Update task status (and sync completed flag)
function updateTaskStatus(id, newStatus) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = newStatus;
        // Sync completed with status
        task.completed = (newStatus === 'done');
        renderTasks();
        if (currentView === 'board') {
            renderBoard();
        }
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
            if (currentView === 'board') {
                renderBoard();
            }
        }, 300);
    }
}

// Clear all completed tasks (syncs with Done column)
function clearCompletedTasks() {
    const completedElements = document.querySelectorAll('.task-item.completed');
    completedElements.forEach(el => el.classList.add('removing'));

    // Also handle board view elements
    const doneColumnCards = document.querySelectorAll('.kanban-column[data-status="done"] .kanban-card');
    doneColumnCards.forEach(el => el.classList.add('removing'));

    setTimeout(() => {
        // Remove all tasks that are completed OR have status 'done'
        tasks = tasks.filter(t => !t.completed && t.status !== 'done');
        renderTasks();
        if (currentView === 'board') {
            renderBoard();
        }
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

    // Also update column counts if in board view
    if (typeof updateColumnCounts === 'function') {
        updateColumnCounts();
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

// Initialize
initializeSampleTasks();

