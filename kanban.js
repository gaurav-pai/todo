// Kanban board rendering and drag-and-drop logic

// Column definitions
const COLUMNS = [
    { id: 'todo', title: 'To Do', status: 'todo' },
    { id: 'inProgress', title: 'In Progress', status: 'inProgress' },
    { id: 'done', title: 'Done', status: 'done' }
];

// Drag state
let draggedTaskId = null;
let draggedFromColumn = null;

// Render the Kanban board
function renderKanbanBoard(tasks) {
    const kanbanBoard = document.getElementById('kanbanBoard');
    if (!kanbanBoard) return;

    // Group tasks by status
    const tasksByStatus = {
        todo: tasks.filter(t => t.status === 'todo'),
        inProgress: tasks.filter(t => t.status === 'inProgress'),
        done: tasks.filter(t => t.status === 'done')
    };

    // Clear the board
    kanbanBoard.innerHTML = '';

    // Create columns
    COLUMNS.forEach(column => {
        const columnElement = createKanbanColumn(column, tasksByStatus[column.id]);
        kanbanBoard.appendChild(columnElement);
    });

    updateTaskCount();
    toggleEmptyState();
}

// Create a Kanban column
function createKanbanColumn(column, tasks) {
    const columnDiv = document.createElement('div');
    columnDiv.className = 'kanban-column';
    columnDiv.dataset.status = column.status;

    // Column header
    const header = document.createElement('div');
    header.className = 'kanban-column-header';
    header.innerHTML = `
        <h3 class="kanban-column-title">${column.title}</h3>
        <span class="kanban-column-count">${tasks.length}</span>
    `;
    columnDiv.appendChild(header);

    // Cards container
    const cardsContainer = document.createElement('div');
    cardsContainer.className = 'kanban-cards';
    cardsContainer.dataset.status = column.status;

    // Add drag-and-drop event listeners to column
    cardsContainer.addEventListener('dragover', handleDragOver);
    cardsContainer.addEventListener('drop', handleDrop);
    cardsContainer.addEventListener('dragleave', handleDragLeave);

    // Add task cards
    tasks.forEach((task, index) => {
        const card = createKanbanCard(task);
        card.style.animationDelay = `${index * 0.05}s`;
        cardsContainer.appendChild(card);
    });

    columnDiv.appendChild(cardsContainer);

    return columnDiv;
}

// Create a Kanban card
function createKanbanCard(task) {
    const card = document.createElement('div');
    card.className = `kanban-card${task.completed ? ' completed' : ''}`;
    card.dataset.id = task.id;
    card.draggable = true;

    card.innerHTML = `
        <div class="kanban-card-content">
            <span class="kanban-card-text">${escapeHtml(task.text)}</span>
            <button class="kanban-card-delete" aria-label="Delete task">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6h18"></path>
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                </svg>
            </button>
        </div>
    `;

    // Drag event listeners
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);

    // Delete button
    const deleteBtn = card.querySelector('.kanban-card-delete');
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteTask(task.id);
    });

    return card;
}

// Drag-and-drop event handlers
function handleDragStart(e) {
    draggedTaskId = e.target.dataset.id;
    const cardsContainer = e.target.closest('.kanban-cards');
    draggedFromColumn = cardsContainer ? cardsContainer.dataset.status : null;

    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', draggedTaskId);
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');

    // Remove all drag-over highlights
    document.querySelectorAll('.kanban-cards').forEach(container => {
        container.classList.remove('drag-over');
    });

    draggedTaskId = null;
    draggedFromColumn = null;
}

function handleDragOver(e) {
    e.preventDefault(); // Allow drop
    e.dataTransfer.dropEffect = 'move';

    const cardsContainer = e.currentTarget;
    cardsContainer.classList.add('drag-over');

    // Get the draggable card being dragged over
    const afterElement = getDragAfterElement(cardsContainer, e.clientY);
    const draggingCard = document.querySelector('.dragging');

    if (afterElement == null) {
        cardsContainer.appendChild(draggingCard);
    } else {
        cardsContainer.insertBefore(draggingCard, afterElement);
    }
}

function handleDragLeave(e) {
    // Only remove highlight if we're leaving the container, not just moving to a child
    if (e.currentTarget === e.target) {
        e.currentTarget.classList.remove('drag-over');
    }
}

function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();

    const cardsContainer = e.currentTarget;
    cardsContainer.classList.remove('drag-over');

    const taskId = e.dataTransfer.getData('text/plain');
    const targetStatus = cardsContainer.dataset.status;

    // Find the task
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Update task status
    const oldStatus = task.status;
    task.status = targetStatus;

    // Sync completed property with status
    if (targetStatus === 'done') {
        task.completed = true;
    } else if (oldStatus === 'done' && targetStatus !== 'done') {
        task.completed = false;
    }

    // Calculate new position within the target column
    const allCardsInColumn = Array.from(cardsContainer.children);
    const draggingCard = document.querySelector('.dragging');
    const newIndex = allCardsInColumn.indexOf(draggingCard);

    // Reorder tasks array
    reorderTasksInColumn(task, targetStatus, newIndex);

    // Re-render the board
    render();
}

// Helper function to determine where to insert the dragged element
function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.kanban-card:not(.dragging)')];

    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;

        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// Reorder tasks in the array based on the new position
function reorderTasksInColumn(movedTask, targetStatus, newIndexInColumn) {
    // Remove the task from its current position
    const taskIndex = tasks.findIndex(t => t.id === movedTask.id);
    if (taskIndex > -1) {
        tasks.splice(taskIndex, 1);
    }

    // Get all tasks in the target column (after removing the moved task)
    const tasksInTargetColumn = tasks.filter(t => t.status === targetStatus);

    // Find the global index where we should insert the task
    let insertIndex;
    if (newIndexInColumn === 0) {
        // Insert at the beginning of the column
        if (tasksInTargetColumn.length === 0) {
            // Column is empty, append to the end
            insertIndex = tasks.length;
        } else {
            // Insert before the first task in this column
            insertIndex = tasks.findIndex(t => t.id === tasksInTargetColumn[0].id);
        }
    } else if (newIndexInColumn >= tasksInTargetColumn.length) {
        // Insert at the end of the column
        if (tasksInTargetColumn.length === 0) {
            insertIndex = tasks.length;
        } else {
            // Insert after the last task in this column
            const lastTaskInColumn = tasksInTargetColumn[tasksInTargetColumn.length - 1];
            insertIndex = tasks.findIndex(t => t.id === lastTaskInColumn.id) + 1;
        }
    } else {
        // Insert before the task at newIndexInColumn
        const taskAtIndex = tasksInTargetColumn[newIndexInColumn];
        insertIndex = tasks.findIndex(t => t.id === taskAtIndex.id);
    }

    // Insert the task at the calculated position
    tasks.splice(insertIndex, 0, movedTask);
}
