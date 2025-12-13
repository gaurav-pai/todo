// Kanban Board Rendering Logic

/**
 * Renders the Kanban board by populating the three columns with task cards
 * based on the task.status property. Clears existing cards before rendering.
 */
function renderKanbanBoard() {
    // Get column containers
    const todoColumn = document.getElementById('kanban-todo-column');
    const inProgressColumn = document.getElementById('kanban-inprogress-column');
    const doneColumn = document.getElementById('kanban-done-column');

    // Get column headers (for counts)
    const todoHeader = document.getElementById('kanban-todo-header');
    const inProgressHeader = document.getElementById('kanban-inprogress-header');
    const doneHeader = document.getElementById('kanban-done-header');

    // Clear existing cards
    todoColumn.innerHTML = '';
    inProgressColumn.innerHTML = '';
    doneColumn.innerHTML = '';

    // Filter tasks by status
    const todoTasks = tasks.filter(task => task.status === 'todo');
    const inProgressTasks = tasks.filter(task => task.status === 'inProgress');
    const doneTasks = tasks.filter(task => task.status === 'done');

    // Update column header counts
    todoHeader.textContent = `TO DO (${todoTasks.length})`;
    inProgressHeader.textContent = `IN PROGRESS (${inProgressTasks.length})`;
    doneHeader.textContent = `DONE (${doneTasks.length})`;

    // Render tasks in each column
    todoTasks.forEach((task, index) => {
        const card = createKanbanCard(task, index);
        todoColumn.appendChild(card);
    });

    inProgressTasks.forEach((task, index) => {
        const card = createKanbanCard(task, index);
        inProgressColumn.appendChild(card);
    });

    doneTasks.forEach((task, index) => {
        const card = createKanbanCard(task, index, true);
        doneColumn.appendChild(card);
    });
}

/**
 * Creates a Kanban card element for a task
 * @param {Object} task - The task object
 * @param {number} index - The index for animation delay
 * @param {boolean} isDone - Whether the card is in the done column
 * @returns {HTMLElement} The card element
 */
function createKanbanCard(task, index = 0, isDone = false) {
    const card = document.createElement('div');
    card.className = `kanban-card${isDone ? ' kanban-card-done' : ''}`;
    card.dataset.id = task.id;
    card.style.animationDelay = `${index * 0.05}s`;

    // Card content
    card.innerHTML = `
        <div class="kanban-card-content">
            ${isDone ? '<span class="kanban-card-checkmark">✓</span>' : ''}
            <span class="kanban-card-text">${escapeHtml(task.text)}</span>
        </div>
        <button class="kanban-card-delete" aria-label="Delete task">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 6h18"></path>
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
            </svg>
        </button>
    `;

    // Event listener for delete button
    const deleteBtn = card.querySelector('.kanban-card-delete');
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteTaskFromKanban(task.id);
    });

    return card;
}

/**
 * Deletes a task from the Kanban board with animation
 * @param {string} id - The task ID
 */
function deleteTaskFromKanban(id) {
    const cardElement = document.querySelector(`.kanban-card[data-id="${id}"]`);
    if (cardElement) {
        cardElement.classList.add('kanban-card-removing');
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            renderKanbanBoard();
        }, 300);
    }
}
