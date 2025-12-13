// Kanban Board Drag and Drop Functionality

// Column status mappings
const COLUMN_STATUS = {
    todo: 'todo',
    inProgress: 'inProgress',
    done: 'done'
};

// Currently dragged task ID
let draggedTaskId = null;

/**
 * Initialize the Kanban board
 */
function initializeKanban() {
    setupDragAndDrop();
}

/**
 * Set up drag and drop event listeners on all columns
 */
function setupDragAndDrop() {
    const columns = document.querySelectorAll('.kanban-column');

    columns.forEach(column => {
        // Prevent default to allow drop
        column.addEventListener('dragover', handleDragOver);

        // Remove highlight when leaving column
        column.addEventListener('dragleave', handleDragLeave);

        // Handle drop event
        column.addEventListener('drop', handleDrop);
    });
}

/**
 * Handle dragstart event on task card
 * @param {DragEvent} event
 * @param {string} taskId
 */
function handleDragStart(event, taskId) {
    draggedTaskId = taskId;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', taskId);

    // Add dragging class to the card
    event.target.classList.add('dragging');
}

/**
 * Handle dragend event on task card
 * @param {DragEvent} event
 */
function handleDragEnd(event) {
    // Remove dragging class
    event.target.classList.remove('dragging');
    draggedTaskId = null;
}

/**
 * Handle dragover event on column
 * @param {DragEvent} event
 */
function handleDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';

    // Add highlight to the column
    const column = event.currentTarget;
    column.classList.add('drop-highlight');
}

/**
 * Handle dragleave event on column
 * @param {DragEvent} event
 */
function handleDragLeave(event) {
    // Only remove highlight if we're leaving the column itself
    // (not when moving between child elements)
    const column = event.currentTarget;
    const rect = column.getBoundingClientRect();
    const x = event.clientX;
    const y = event.clientY;

    if (x < rect.left || x >= rect.right || y < rect.top || y >= rect.bottom) {
        column.classList.remove('drop-highlight');
    }
}

/**
 * Handle drop event on column
 * @param {DragEvent} event
 */
function handleDrop(event) {
    event.preventDefault();

    const column = event.currentTarget;
    column.classList.remove('drop-highlight');

    // Get the task ID from the data transfer
    const taskId = event.dataTransfer.getData('text/plain');

    if (!taskId) return;

    // Get the new status from the column's data attribute
    const newStatus = column.dataset.status;

    // Find the task in the tasks array
    const task = tasks.find(t => t.id === taskId);

    if (!task) return;

    // Check if the task is being dropped in a different column
    if (task.status === newStatus) {
        // Same column - no state change needed
        return;
    }

    // Update the task status
    task.status = newStatus;

    // Sync the completed property with status
    // When moved to "done", mark as completed
    // When moved out of "done", mark as not completed
    if (newStatus === COLUMN_STATUS.done) {
        task.completed = true;
    } else {
        task.completed = false;
    }

    // Re-render the board to reflect changes
    renderKanbanBoard();
}

/**
 * Render the Kanban board
 */
function renderKanbanBoard() {
    // Get all columns
    const todoColumn = document.querySelector('[data-status="todo"] .column-tasks');
    const inProgressColumn = document.querySelector('[data-status="inProgress"] .column-tasks');
    const doneColumn = document.querySelector('[data-status="done"] .column-tasks');

    if (!todoColumn || !inProgressColumn || !doneColumn) return;

    // Clear all columns
    todoColumn.innerHTML = '';
    inProgressColumn.innerHTML = '';
    doneColumn.innerHTML = '';

    // Filter tasks by status
    const todoTasks = tasks.filter(t => t.status === COLUMN_STATUS.todo);
    const inProgressTasks = tasks.filter(t => t.status === COLUMN_STATUS.inProgress);
    const doneTasks = tasks.filter(t => t.status === COLUMN_STATUS.done);

    // Render tasks in each column
    todoTasks.forEach(task => {
        todoColumn.appendChild(createKanbanCard(task));
    });

    inProgressTasks.forEach(task => {
        inProgressColumn.appendChild(createKanbanCard(task));
    });

    doneTasks.forEach(task => {
        doneColumn.appendChild(createKanbanCard(task));
    });

    // Update column counts
    updateColumnCounts();
}

/**
 * Create a Kanban card element
 * @param {Object} task
 * @returns {HTMLElement}
 */
function createKanbanCard(task) {
    const card = document.createElement('div');
    card.className = 'kanban-card';
    card.draggable = true;
    card.dataset.id = task.id;

    card.innerHTML = `
        <div class="card-content">
            <div class="card-text">${escapeHtml(task.text)}</div>
            <button class="card-delete-btn" aria-label="Delete task">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6h18"></path>
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                </svg>
            </button>
        </div>
    `;

    // Add drag event listeners
    card.addEventListener('dragstart', (e) => handleDragStart(e, task.id));
    card.addEventListener('dragend', handleDragEnd);

    // Add delete button listener
    const deleteBtn = card.querySelector('.card-delete-btn');
    deleteBtn.addEventListener('click', () => deleteTaskFromKanban(task.id));

    return card;
}

/**
 * Delete a task from the Kanban board
 * @param {string} taskId
 */
function deleteTaskFromKanban(taskId) {
    const card = document.querySelector(`.kanban-card[data-id="${taskId}"]`);
    if (card) {
        card.style.animation = 'cardSlideOut 0.3s ease-out forwards';

        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== taskId);
            renderKanbanBoard();
            // Update list view as well if needed
            if (typeof renderTasks === 'function') {
                renderTasks();
            }
        }, 300);
    }
}

/**
 * Update the count display for each column
 */
function updateColumnCounts() {
    const columns = document.querySelectorAll('.kanban-column');

    columns.forEach(column => {
        const status = column.dataset.status;
        const count = tasks.filter(t => t.status === status).length;
        const countElement = column.querySelector('.column-count');

        if (countElement) {
            countElement.textContent = `${count} ${count === 1 ? 'task' : 'tasks'}`;
        }
    });
}

// Animation for card removal
const style = document.createElement('style');
style.textContent = `
    @keyframes cardSlideOut {
        to {
            opacity: 0;
            transform: translateX(20px);
            height: 0;
            padding: 0;
            margin: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize Kanban board when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeKanban);
} else {
    initializeKanban();
}
