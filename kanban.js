// Kanban Board Logic

// DOM Elements
const kanbanBoard = document.getElementById('kanbanBoard');
const listViewBtn = document.getElementById('listViewBtn');
const boardViewBtn = document.getElementById('boardViewBtn');
const tasksSection = document.querySelector('.tasks-section');
const container = document.querySelector('.container');

// Column task containers
const todoTasks = document.getElementById('todoTasks');
const inProgressTasks = document.getElementById('inProgressTasks');
const doneTasks = document.getElementById('doneTasks');

// Column count elements
const todoCount = document.getElementById('todoCount');
const inProgressCount = document.getElementById('inProgressCount');
const doneCount = document.getElementById('doneCount');

// Column inputs
const todoInput = document.getElementById('todoInput');
const inProgressInput = document.getElementById('inProgressInput');
const doneInput = document.getElementById('doneInput');

// Column add buttons
const kanbanAddBtns = document.querySelectorAll('.kanban-add-btn');

// Initialize view toggle
function initViewToggle() {
    listViewBtn.addEventListener('click', () => switchView('list'));
    boardViewBtn.addEventListener('click', () => switchView('board'));
}

// Switch between list and board view
function switchView(view) {
    currentView = view;

    if (view === 'list') {
        listViewBtn.classList.add('active');
        boardViewBtn.classList.remove('active');
        tasksSection.classList.remove('hidden');
        kanbanBoard.classList.remove('visible');
        container.classList.remove('board-view');
    } else {
        listViewBtn.classList.remove('active');
        boardViewBtn.classList.add('active');
        tasksSection.classList.add('hidden');
        kanbanBoard.classList.add('visible');
        container.classList.add('board-view');
        renderBoard();
    }
}

// Render the Kanban board
function renderBoard() {
    // Clear all columns
    todoTasks.innerHTML = '';
    inProgressTasks.innerHTML = '';
    doneTasks.innerHTML = '';

    // Separate tasks by status
    const todoList = tasks.filter(t => t.status === 'todo');
    const inProgressList = tasks.filter(t => t.status === 'inProgress');
    const doneList = tasks.filter(t => t.status === 'done');

    // Render each column
    renderColumnTasks(todoTasks, todoList);
    renderColumnTasks(inProgressTasks, inProgressList);
    renderColumnTasks(doneTasks, doneList);

    // Update column counts
    updateColumnCounts();

    // Show empty state if needed
    showColumnEmptyState(todoTasks, todoList.length);
    showColumnEmptyState(inProgressTasks, inProgressList.length);
    showColumnEmptyState(doneTasks, doneList.length);
}

// Render tasks for a specific column
function renderColumnTasks(container, taskList) {
    taskList.forEach((task, index) => {
        const card = createKanbanCard(task);
        card.style.animationDelay = `${index * 0.05}s`;
        container.appendChild(card);
    });
}

// Create a Kanban card element
function createKanbanCard(task) {
    const card = document.createElement('div');
    card.className = 'kanban-card';
    card.dataset.id = task.id;
    card.draggable = true;

    card.innerHTML = `
        <span class="kanban-card-text">${escapeHtml(task.text)}</span>
        <button class="kanban-card-delete" aria-label="Delete task">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
        </button>
    `;

    // Delete button event
    const deleteBtn = card.querySelector('.kanban-card-delete');
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteTask(task.id);
    });

    // Drag events
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);

    return card;
}

// Update column task counts
function updateColumnCounts() {
    const todoList = tasks.filter(t => t.status === 'todo');
    const inProgressList = tasks.filter(t => t.status === 'inProgress');
    const doneList = tasks.filter(t => t.status === 'done');

    todoCount.textContent = todoList.length;
    inProgressCount.textContent = inProgressList.length;
    doneCount.textContent = doneList.length;
}

// Show empty state for a column
function showColumnEmptyState(container, count) {
    const existingEmpty = container.querySelector('.kanban-empty');
    if (existingEmpty) {
        existingEmpty.remove();
    }

    if (count === 0) {
        const empty = document.createElement('div');
        empty.className = 'kanban-empty';
        empty.textContent = 'No tasks';
        container.appendChild(empty);
    }
}

// Drag and Drop Handlers
let draggedCard = null;

function handleDragStart(e) {
    draggedCard = e.target;
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', e.target.dataset.id);
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    draggedCard = null;

    // Remove drag-over class from all columns
    document.querySelectorAll('.kanban-tasks').forEach(col => {
        col.classList.remove('drag-over');
    });
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    e.currentTarget.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');

    const taskId = e.dataTransfer.getData('text/plain');
    const column = e.currentTarget.closest('.kanban-column');
    const newStatus = column.dataset.status;

    if (taskId && newStatus) {
        updateTaskStatus(taskId, newStatus);
    }
}

// Initialize drag and drop on task containers
function initDragAndDrop() {
    const taskContainers = document.querySelectorAll('.kanban-tasks');
    taskContainers.forEach(container => {
        container.addEventListener('dragover', handleDragOver);
        container.addEventListener('dragleave', handleDragLeave);
        container.addEventListener('drop', handleDrop);
    });
}

// Handle column-specific task creation
function initColumnTaskCreation() {
    // Add button click handlers
    kanbanAddBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const status = btn.dataset.status;
            const input = btn.previousElementSibling;
            addTaskFromColumn(input, status);
        });
    });

    // Enter key handlers for inputs
    [todoInput, inProgressInput, doneInput].forEach(input => {
        const status = input.closest('.kanban-column').dataset.status;
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addTaskFromColumn(input, status);
            }
        });
    });
}

// Add task from column input
function addTaskFromColumn(input, status) {
    const text = input.value.trim();
    if (text) {
        addTask(text, status);
        input.value = '';
        input.focus();
    }
}

// Initialize Kanban functionality
function initKanban() {
    initViewToggle();
    initDragAndDrop();
    initColumnTaskCreation();
    // Update column counts on initial load
    updateColumnCounts();
}

// Initialize on DOM load (deferred to ensure app.js has loaded)
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initKanban);
} else {
    // DOM already ready, initialize immediately
    initKanban();
}
