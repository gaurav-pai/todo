// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const tasksCount = document.getElementById('tasksCount');
const clearCompleted = document.getElementById('clearCompleted');
const emptyState = document.getElementById('emptyState');

// View toggle elements
const listViewBtn = document.getElementById('listViewBtn');
const boardViewBtn = document.getElementById('boardViewBtn');
const listViewContainer = document.getElementById('listViewContainer');
const kanbanBoardContainer = document.getElementById('kanbanBoardContainer');

// Task array (in-memory, resets on refresh)
let tasks = [];

// Current view state
let currentView = 'list'; // 'list' or 'board'

// Initialize with some sample tasks
function initializeSampleTasks() {
    const sampleTasks = [
        { id: generateId(), text: 'Welcome to your todo list!', completed: true, status: 'done' },
        { id: generateId(), text: 'Click the checkbox to complete a task', completed: false, status: 'todo' },
        { id: generateId(), text: 'Add new tasks using the input above', completed: false, status: 'inProgress' },
    ];
    tasks = sampleTasks;
    renderCurrentView();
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
        status: 'todo' // New tasks start in "To Do"
    };
    tasks.unshift(task); // Add to beginning
    renderCurrentView();
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        // Update status based on completion
        if (task.completed) {
            task.status = 'done';
        } else if (task.status === 'done') {
            task.status = 'todo';
        }
        renderCurrentView();
    }
}

// Delete a task
function deleteTask(id) {
    const taskElement = document.querySelector(`.task-item[data-id="${id}"]`);
    if (taskElement) {
        taskElement.classList.add('removing');
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            renderCurrentView();
        }, 300);
    }
}

// Clear all completed tasks
function clearCompletedTasks() {
    const completedElements = document.querySelectorAll('.task-item.completed, .kanban-card.completed');
    completedElements.forEach(el => el.classList.add('removing'));

    setTimeout(() => {
        tasks = tasks.filter(t => !t.completed);
        renderCurrentView();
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

// View switching functions
function switchToListView() {
    currentView = 'list';
    listViewContainer.style.display = 'block';
    kanbanBoardContainer.style.display = 'none';
    listViewBtn.classList.add('active');
    boardViewBtn.classList.remove('active');
    sessionStorage.setItem('taskViewPreference', 'list');
    renderTasks();
}

function switchToBoardView() {
    currentView = 'board';
    listViewContainer.style.display = 'none';
    kanbanBoardContainer.style.display = 'block';
    listViewBtn.classList.remove('active');
    boardViewBtn.classList.add('active');
    sessionStorage.setItem('taskViewPreference', 'board');
    renderKanbanBoard();
}

function renderCurrentView() {
    if (currentView === 'board') {
        renderKanbanBoard();
    } else {
        renderTasks();
    }
}

// Event listeners for view toggle buttons
listViewBtn.addEventListener('click', switchToListView);
boardViewBtn.addEventListener('click', switchToBoardView);

// Load view preference from sessionStorage
function loadViewPreference() {
    const savedView = sessionStorage.getItem('taskViewPreference');
    if (savedView === 'board') {
        switchToBoardView();
    } else {
        switchToListView();
    }
}

// Initialize
initializeSampleTasks();
loadViewPreference();

