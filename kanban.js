// Kanban Board Module
// This file handles the rendering and interaction logic for the Kanban board view

// DOM Elements for Kanban board
const todoTasks = document.getElementById('todoTasks');
const inProgressTasks = document.getElementById('inProgressTasks');
const doneTasks = document.getElementById('doneTasks');
const todoCount = document.getElementById('todoCount');
const inProgressCount = document.getElementById('inProgressCount');
const doneCount = document.getElementById('doneCount');

// Column mapping for status
const columnMap = {
    'todo': { container: todoTasks, count: todoCount },
    'inProgress': { container: inProgressTasks, count: inProgressCount },
    'done': { container: doneTasks, count: doneCount }
};

// Render the Kanban board
function renderKanbanBoard() {
    // Clear all columns
    todoTasks.innerHTML = '';
    inProgressTasks.innerHTML = '';
    doneTasks.innerHTML = '';

    // Group tasks by status
    const todoItems = tasks.filter(t => t.status === 'todo');
    const inProgressItems = tasks.filter(t => t.status === 'inProgress');
    const doneItems = tasks.filter(t => t.status === 'done');

    // Render tasks in each column
    todoItems.forEach((task, index) => {
        const card = createTaskCard(task);
        card.style.animationDelay = `${index * 0.05}s`;
        todoTasks.appendChild(card);
    });

    inProgressItems.forEach((task, index) => {
        const card = createTaskCard(task);
        card.style.animationDelay = `${index * 0.05}s`;
        inProgressTasks.appendChild(card);
    });

    doneItems.forEach((task, index) => {
        const card = createTaskCard(task);
        card.style.animationDelay = `${index * 0.05}s`;
        doneTasks.appendChild(card);
    });

    // Update column counts
    updateColumnCounts();
}

// Create a task card element for the Kanban board
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card${task.completed ? ' completed' : ''}`;
    card.dataset.id = task.id;
    card.draggable = true;

    card.innerHTML = `
        <span class="card-text">${escapeHtml(task.text)}</span>
        <button class="card-delete-btn" aria-label="Delete task">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 6h18"></path>
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
            </svg>
        </button>
    `;

    // Add drag event listeners
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);

    return card;
}

// Update the task counts in column headers
function updateColumnCounts() {
    const todoItems = tasks.filter(t => t.status === 'todo');
    const inProgressItems = tasks.filter(t => t.status === 'inProgress');
    const doneItems = tasks.filter(t => t.status === 'done');

    todoCount.textContent = todoItems.length;
    inProgressCount.textContent = inProgressItems.length;
    doneCount.textContent = doneItems.length;
}

// Delete a task from Kanban board (using event delegation)
function deleteKanbanTask(id) {
    const taskCard = document.querySelector(`.task-card[data-id="${id}"]`);
    if (taskCard) {
        taskCard.classList.add('removing');
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            renderKanbanBoard();
        }, 300);
    }
}

// Event delegation for delete buttons on Kanban board
kanbanBoard.addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('.card-delete-btn');
    if (deleteBtn) {
        const card = deleteBtn.closest('.task-card');
        if (card) {
            const taskId = card.dataset.id;
            deleteKanbanTask(taskId);
        }
    }
});

// Drag and Drop handlers
let draggedCard = null;

function handleDragStart(e) {
    draggedCard = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', this.dataset.id);
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
    draggedCard = null;

    // Remove drop indicators from all columns
    document.querySelectorAll('.column-tasks').forEach(col => {
        col.classList.remove('drag-over');
    });
}

// Column drag over and drop handlers
document.querySelectorAll('.column-tasks').forEach(column => {
    column.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        column.classList.add('drag-over');
    });

    column.addEventListener('dragleave', (e) => {
        // Only remove if leaving the column entirely
        if (!column.contains(e.relatedTarget)) {
            column.classList.remove('drag-over');
        }
    });

    column.addEventListener('drop', (e) => {
        e.preventDefault();
        column.classList.remove('drag-over');

        const taskId = e.dataTransfer.getData('text/plain');
        const newStatus = column.parentElement.dataset.status;

        // Update task status
        const task = tasks.find(t => t.id === taskId);
        if (task && task.status !== newStatus) {
            task.status = newStatus;

            // Sync completed flag with status
            if (newStatus === 'done') {
                task.completed = true;
            } else {
                task.completed = false;
            }

            renderKanbanBoard();
        }
    });
});
