// Kanban Board Logic

// DOM Elements for Kanban
const todoTasks = document.getElementById('todoTasks');
const inProgressTasks = document.getElementById('inProgressTasks');
const doneTasks = document.getElementById('doneTasks');
const todoCount = document.getElementById('todoCount');
const inProgressCount = document.getElementById('inProgressCount');
const doneCount = document.getElementById('doneCount');

// Drag state
let draggedCard = null;
let draggedTaskId = null;

// Create kanban card element
function createKanbanCard(task) {
    const card = document.createElement('div');
    card.className = `kanban-card${task.completed ? ' completed' : ''}`;
    card.dataset.id = task.id;
    card.draggable = true;
    
    card.innerHTML = `
        <span class="kanban-card-text">${escapeHtml(task.text)}</span>
        <button class="kanban-card-delete" aria-label="Delete task">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
        </button>
    `;
    
    // Delete button event
    const deleteBtn = card.querySelector('.kanban-card-delete');
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        card.style.opacity = '0';
        card.style.transform = 'scale(0.8)';
        setTimeout(() => {
            deleteTask(task.id);
        }, 200);
    });
    
    // Drag events
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);
    
    return card;
}

// Render kanban board
function renderKanbanBoard() {
    // Clear columns
    todoTasks.innerHTML = '';
    inProgressTasks.innerHTML = '';
    doneTasks.innerHTML = '';
    
    // Filter and render tasks by status
    const todoItems = tasks.filter(t => t.status === 'todo');
    const inProgressItems = tasks.filter(t => t.status === 'inProgress');
    const doneItems = tasks.filter(t => t.status === 'done');
    
    todoItems.forEach(task => {
        todoTasks.appendChild(createKanbanCard(task));
    });
    
    inProgressItems.forEach(task => {
        inProgressTasks.appendChild(createKanbanCard(task));
    });
    
    doneItems.forEach(task => {
        doneTasks.appendChild(createKanbanCard(task));
    });
    
    // Update counts
    todoCount.textContent = todoItems.length;
    inProgressCount.textContent = inProgressItems.length;
    doneCount.textContent = doneItems.length;
}

// Drag and Drop Handlers
function handleDragStart(e) {
    draggedCard = this;
    draggedTaskId = this.dataset.id;
    this.classList.add('dragging');
    
    // Set drag data
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', draggedTaskId);
    
    // Add slight delay for visual effect
    setTimeout(() => {
        this.style.opacity = '0.5';
    }, 0);
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
    this.style.opacity = '1';
    
    // Remove drag-over class from all columns
    document.querySelectorAll('.kanban-column').forEach(col => {
        col.classList.remove('drag-over');
    });
    
    draggedCard = null;
    draggedTaskId = null;
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    const column = e.target.closest('.kanban-column');
    if (column) {
        column.classList.add('drag-over');
    }
}

function handleDragLeave(e) {
    const column = e.target.closest('.kanban-column');
    if (column && !column.contains(e.relatedTarget)) {
        column.classList.remove('drag-over');
    }
}

function handleDrop(e) {
    e.preventDefault();
    
    const column = e.target.closest('.kanban-column');
    if (!column || !draggedTaskId) return;
    
    const newStatus = column.dataset.status;
    
    // Update task status
    updateTaskStatus(draggedTaskId, newStatus);
    
    // Remove drag-over class
    column.classList.remove('drag-over');
}

// Setup column drag events
function setupColumnDragEvents() {
    const columns = document.querySelectorAll('.kanban-column');
    
    columns.forEach(column => {
        column.addEventListener('dragover', handleDragOver);
        column.addEventListener('dragleave', handleDragLeave);
        column.addEventListener('drop', handleDrop);
    });
}

// Setup column add buttons
function setupColumnAddButtons() {
    const addButtons = document.querySelectorAll('.column-add-btn');
    
    addButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const status = btn.dataset.status;
            const text = prompt('Enter task:');
            if (text && text.trim()) {
                addTask(text.trim(), status);
            }
        });
    });
}

// Initialize kanban
document.addEventListener('DOMContentLoaded', () => {
    setupColumnDragEvents();
    setupColumnAddButtons();
});

