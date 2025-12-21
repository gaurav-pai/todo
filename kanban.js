// Kanban Board Rendering Logic

// DOM Elements
const kanbanBoard = document.getElementById('kanbanBoard');
const todoTasksContainer = document.getElementById('todoTasks');
const inProgressTasksContainer = document.getElementById('inProgressTasks');
const doneTasksContainer = document.getElementById('doneTasks');
const todoCount = document.getElementById('todoCount');
const inProgressCount = document.getElementById('inProgressCount');
const doneCount = document.getElementById('doneCount');

// Column mapping
const columnContainers = {
    todo: todoTasksContainer,
    inProgress: inProgressTasksContainer,
    done: doneTasksContainer
};

const columnCounts = {
    todo: todoCount,
    inProgress: inProgressCount,
    done: doneCount
};

// Create a task card element for the Kanban board
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.dataset.id = task.id;

    card.innerHTML = `
        <span class="task-card-text">${escapeHtml(task.text)}</span>
        <button class="card-delete-btn" aria-label="Delete task">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 6h18"></path>
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
            </svg>
        </button>
    `;

    // Event listener for delete button
    const deleteBtn = card.querySelector('.card-delete-btn');
    deleteBtn.addEventListener('click', () => deleteTaskFromBoard(task.id));

    return card;
}

// Delete task from board (with animation)
function deleteTaskFromBoard(id) {
    const cardElement = document.querySelector(`.task-card[data-id="${id}"]`);
    if (cardElement) {
        cardElement.classList.add('removing');
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            renderKanbanBoard();
        }, 300);
    }
}

// Render the entire Kanban board
function renderKanbanBoard() {
    // Clear all columns
    todoTasksContainer.innerHTML = '';
    inProgressTasksContainer.innerHTML = '';
    doneTasksContainer.innerHTML = '';

    // Count tasks by status
    const counts = {
        todo: 0,
        inProgress: 0,
        done: 0
    };

    // Render tasks into their respective columns
    tasks.forEach((task, index) => {
        const status = task.status || 'todo'; // Default to 'todo' if no status
        const container = columnContainers[status];

        if (container) {
            const card = createTaskCard(task);
            // Add staggered animation delay
            card.style.animationDelay = `${index * 0.05}s`;
            container.appendChild(card);
            counts[status]++;
        }
    });

    // Update column counts
    todoCount.textContent = counts.todo.toString();
    inProgressCount.textContent = counts.inProgress.toString();
    doneCount.textContent = counts.done.toString();
}

// Initialize Kanban board rendering (will be called when view is toggled)
function initKanbanBoard() {
    renderKanbanBoard();
}

// Call render when the script loads (but board is hidden by default)
// This ensures the board is ready when the view is switched
if (typeof tasks !== 'undefined') {
    renderKanbanBoard();
}
