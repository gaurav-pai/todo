// Kanban Board - Column-based rendering for tasks
// This module handles the Kanban board view rendering

// Column configuration
const COLUMNS = [
    { id: 'todo', title: 'To Do', emptyText: 'No tasks to do' },
    { id: 'inProgress', title: 'In Progress', emptyText: 'No tasks in progress' },
    { id: 'done', title: 'Done', emptyText: 'No completed tasks' }
];

// Current view state: 'list' or 'board'
let currentView = 'list';

/**
 * Get DOM elements for the board (cached after first call)
 */
let boardElements = null;
function getBoardElements() {
    if (!boardElements) {
        boardElements = {
            board: document.getElementById('kanbanBoard'),
            tasksSection: document.querySelector('.tasks-section'),
            listViewBtn: document.getElementById('listViewBtn'),
            boardViewBtn: document.getElementById('boardViewBtn')
        };
    }
    return boardElements;
}

/**
 * Create a task card element for the Kanban board
 * @param {Object} task - The task object with id, text, completed, and status
 * @returns {HTMLElement} - The task card element
 */
function createBoardTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'kanban-task-card';
    card.dataset.id = task.id;

    card.innerHTML = `
        <label class="kanban-task-checkbox">
            <input type="checkbox" ${task.completed ? 'checked' : ''}>
            <span class="checkmark"></span>
        </label>
        <div class="kanban-task-content">
            <span class="kanban-task-text">${escapeHtml(task.text)}</span>
        </div>
        <button class="kanban-task-delete" aria-label="Delete task">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 6h18"></path>
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
            </svg>
        </button>
    `;

    // Event listeners
    const checkbox = card.querySelector('input[type="checkbox"]');
    checkbox.addEventListener('change', () => {
        toggleTaskStatus(task.id);
    });

    const deleteBtn = card.querySelector('.kanban-task-delete');
    deleteBtn.addEventListener('click', () => {
        deleteBoardTask(task.id);
    });

    return card;
}

/**
 * Toggle task status when checkbox is clicked in board view
 * Updates both completed flag and status field
 * @param {string} id - Task ID
 */
function toggleTaskStatus(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        // Toggle completed state and update status accordingly
        task.completed = !task.completed;

        // Sync status with completed state
        if (task.completed) {
            task.status = 'done';
        } else {
            // If unchecking, move back to todo
            task.status = 'todo';
        }

        // Re-render appropriate view
        if (currentView === 'board') {
            renderBoard();
        } else {
            renderTasks();
        }
    }
}

/**
 * Delete task from board view with animation
 * @param {string} id - Task ID
 */
function deleteBoardTask(id) {
    const cardElement = document.querySelector(`.kanban-task-card[data-id="${id}"]`);
    if (cardElement) {
        cardElement.classList.add('removing');
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            if (currentView === 'board') {
                renderBoard();
            } else {
                renderTasks();
            }
        }, 300);
    }
}

/**
 * Render a single column with its tasks
 * @param {string} columnId - The column status (todo, inProgress, done)
 * @param {Array} columnTasks - Tasks belonging to this column
 * @returns {Object} - Column element and count
 */
function renderColumn(columnId, columnTasks) {
    const columnConfig = COLUMNS.find(c => c.id === columnId);
    const columnElement = document.querySelector(`.kanban-column[data-status="${columnId}"]`);

    if (!columnElement) return;

    const contentElement = columnElement.querySelector('.kanban-column-content');
    const countElement = columnElement.querySelector('.kanban-column-count');

    // Update count
    countElement.textContent = columnTasks.length;

    // Clear existing content
    contentElement.innerHTML = '';

    // Add tasks or empty state
    if (columnTasks.length === 0) {
        const emptyDiv = document.createElement('div');
        emptyDiv.className = 'kanban-column-empty';
        emptyDiv.textContent = columnConfig.emptyText;
        contentElement.appendChild(emptyDiv);
    } else {
        columnTasks.forEach((task, index) => {
            const card = createBoardTaskCard(task);
            card.style.animationDelay = `${index * 0.05}s`;
            contentElement.appendChild(card);
        });
    }
}

/**
 * Main render function for the Kanban board
 * Clears and rebuilds all columns from the tasks array
 */
function renderBoard() {
    const elements = getBoardElements();
    if (!elements.board) return;

    // Group tasks by status
    const tasksByStatus = {
        todo: tasks.filter(t => t.status === 'todo'),
        inProgress: tasks.filter(t => t.status === 'inProgress'),
        done: tasks.filter(t => t.status === 'done')
    };

    // Render each column
    COLUMNS.forEach(column => {
        renderColumn(column.id, tasksByStatus[column.id]);
    });
}

/**
 * Switch to a specific view (list or board)
 * @param {string} view - 'list' or 'board'
 */
function switchView(view) {
    const elements = getBoardElements();
    if (!elements.board || !elements.tasksSection) return;

    currentView = view;

    if (view === 'board') {
        // Show board, hide list
        elements.board.classList.add('visible');
        elements.tasksSection.classList.add('hidden');
        elements.boardViewBtn.classList.add('active');
        elements.listViewBtn.classList.remove('active');
        renderBoard();
    } else {
        // Show list, hide board
        elements.board.classList.remove('visible');
        elements.tasksSection.classList.remove('hidden');
        elements.listViewBtn.classList.add('active');
        elements.boardViewBtn.classList.remove('active');
        renderTasks();
    }
}

/**
 * Initialize view toggle buttons
 */
function initializeViewToggle() {
    const elements = getBoardElements();

    if (elements.listViewBtn) {
        elements.listViewBtn.addEventListener('click', () => switchView('list'));
    }

    if (elements.boardViewBtn) {
        elements.boardViewBtn.addEventListener('click', () => switchView('board'));
    }
}

/**
 * Get current view state
 * @returns {string} - 'list' or 'board'
 */
function getCurrentView() {
    return currentView;
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    initializeViewToggle();
});
