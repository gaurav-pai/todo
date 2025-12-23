// Kanban Board Logic

// Column definitions
const COLUMNS = [
    { id: 'todo', title: 'To Do', status: 'todo' },
    { id: 'inProgress', title: 'In Progress', status: 'inProgress' },
    { id: 'done', title: 'Done', status: 'done' }
];

// Get kanban board element
const kanbanBoard = document.getElementById('kanbanBoard');

// Render the Kanban board
function renderKanbanBoard() {
    if (!kanbanBoard) return;

    // Clear existing content
    kanbanBoard.innerHTML = '';

    // Create columns container
    const columnsContainer = document.createElement('div');
    columnsContainer.className = 'kanban-columns';

    // Create each column
    COLUMNS.forEach(column => {
        const columnElement = createColumn(column);
        columnsContainer.appendChild(columnElement);
    });

    kanbanBoard.appendChild(columnsContainer);
}

// Create a column element
function createColumn(column) {
    const columnDiv = document.createElement('div');
    columnDiv.className = 'kanban-column';
    columnDiv.dataset.status = column.status;

    // Get tasks for this column
    const columnTasks = tasks.filter(task => task.status === column.status);

    // Create column header
    const header = document.createElement('div');
    header.className = 'kanban-column-header';

    const title = document.createElement('h3');
    title.className = 'kanban-column-title';
    title.textContent = `${column.title} (${columnTasks.length})`;

    header.appendChild(title);
    columnDiv.appendChild(header);

    // Create tasks container
    const tasksContainer = document.createElement('div');
    tasksContainer.className = 'kanban-tasks';

    // Add task cards
    columnTasks.forEach(task => {
        const card = createTaskCard(task);
        tasksContainer.appendChild(card);
    });

    columnDiv.appendChild(tasksContainer);

    return columnDiv;
}

// Create a task card element
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'kanban-card';
    card.dataset.id = task.id;

    // Add completed class for done tasks
    if (task.status === 'done') {
        card.classList.add('kanban-card-done');
    }

    // Task text
    const taskText = document.createElement('div');
    taskText.className = 'kanban-card-text';
    taskText.textContent = task.text;

    card.appendChild(taskText);

    return card;
}

// Initialize board when tasks change
function initializeKanbanBoard() {
    renderKanbanBoard();
}

// Initialize on load
if (kanbanBoard) {
    initializeKanbanBoard();
}
