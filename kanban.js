// Kanban Board Rendering
// This file handles the static rendering of the Kanban board view

// Column configuration
const KANBAN_COLUMNS = [
    { id: 'todo', title: 'To Do', status: 'todo' },
    { id: 'inProgress', title: 'In Progress', status: 'inProgress' },
    { id: 'done', title: 'Done', status: 'done' }
];

/**
 * Renders the Kanban board by dynamically generating the board's HTML.
 * This function clears the existing content and rebuilds the board from the tasks array.
 */
function renderKanbanBoard() {
    const kanbanBoard = document.getElementById('kanbanBoard');
    if (!kanbanBoard) return;

    // Clear existing content
    kanbanBoard.innerHTML = '';

    // Create columns
    KANBAN_COLUMNS.forEach((column, columnIndex) => {
        const columnElement = createKanbanColumn(column, columnIndex);
        kanbanBoard.appendChild(columnElement);
    });
}

/**
 * Creates a Kanban column element with its header and task cards
 * @param {Object} column - Column configuration object with id, title, and status
 * @param {number} columnIndex - Index of the column for animation delay
 * @returns {HTMLElement} The column DOM element
 */
function createKanbanColumn(column, columnIndex) {
    const columnDiv = document.createElement('div');
    columnDiv.className = 'kanban-column';
    columnDiv.dataset.status = column.status;

    // Get tasks for this column
    const columnTasks = getTasksByStatus(column.status);
    const taskCount = columnTasks.length;

    // Create column header
    const header = document.createElement('div');
    header.className = 'kanban-column-header';
    header.innerHTML = `
        <span class="kanban-column-title">${escapeHtml(column.title)}</span>
        <span class="kanban-column-count">${taskCount}</span>
    `;
    columnDiv.appendChild(header);

    // Create column content container
    const content = document.createElement('div');
    content.className = 'kanban-column-content';
    content.dataset.status = column.status;

    // Add task cards or empty state
    if (columnTasks.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'kanban-column-empty';
        emptyState.textContent = 'No tasks';
        content.appendChild(emptyState);
    } else {
        columnTasks.forEach((task, taskIndex) => {
            const card = createKanbanCard(task, taskIndex);
            content.appendChild(card);
        });
    }

    columnDiv.appendChild(content);
    return columnDiv;
}

/**
 * Creates a task card element for the Kanban board
 * @param {Object} task - Task object with id, text, completed, and status properties
 * @param {number} index - Index of the task for animation delay
 * @returns {HTMLElement} The task card DOM element
 */
function createKanbanCard(task, index) {
    const card = document.createElement('div');
    card.className = 'kanban-card';
    card.dataset.id = task.id;
    card.style.animationDelay = `${index * 0.05}s`;

    const cardText = document.createElement('span');
    cardText.className = 'kanban-card-text';
    cardText.textContent = escapeHtml(task.text);

    card.appendChild(cardText);
    return card;
}

/**
 * Filters tasks by their status
 * @param {string} status - The status to filter by ('todo', 'inProgress', 'done')
 * @returns {Array} Array of tasks matching the given status
 */
function getTasksByStatus(status) {
    // Access the global tasks array from app.js
    return tasks.filter(task => task.status === status);
}
