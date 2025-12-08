// Kanban Board Rendering Logic

// Render the Kanban board from the global tasks array
function renderKanbanBoard() {
    // Get column containers
    const todoCards = document.getElementById('todoCards');
    const inProgressCards = document.getElementById('inProgressCards');
    const doneCards = document.getElementById('doneCards');

    const todoCount = document.getElementById('todoCount');
    const inProgressCount = document.getElementById('inProgressCount');
    const doneCount = document.getElementById('doneCount');

    // Clear all columns (full re-render pattern)
    todoCards.innerHTML = '';
    inProgressCards.innerHTML = '';
    doneCards.innerHTML = '';

    // Filter tasks by status
    const todoTasks = tasks.filter(task => task.status === 'todo');
    const inProgressTasks = tasks.filter(task => task.status === 'inProgress');
    const doneTasks = tasks.filter(task => task.status === 'done');

    // Render tasks in each column
    todoTasks.forEach((task, index) => {
        const card = createKanbanCard(task);
        card.style.animationDelay = `${index * 0.05}s`;
        todoCards.appendChild(card);
    });

    inProgressTasks.forEach((task, index) => {
        const card = createKanbanCard(task);
        card.style.animationDelay = `${index * 0.05}s`;
        inProgressCards.appendChild(card);
    });

    doneTasks.forEach((task, index) => {
        const card = createKanbanCard(task);
        card.style.animationDelay = `${index * 0.05}s`;
        doneCards.appendChild(card);
    });

    // Update column counts
    todoCount.textContent = todoTasks.length.toString();
    inProgressCount.textContent = inProgressTasks.length.toString();
    doneCount.textContent = doneTasks.length.toString();
}

// Create a Kanban card element for a task
function createKanbanCard(task) {
    const card = document.createElement('div');
    card.className = `kanban-card${task.completed ? ' completed' : ''}`;
    card.dataset.id = task.id;

    card.innerHTML = `
        <div class="card-content">
            <p class="card-text">${escapeHtml(task.text)}</p>
            <button class="card-delete-btn" aria-label="Delete task">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6h18"></path>
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                </svg>
            </button>
        </div>
    `;

    // Event listener for delete button
    const deleteBtn = card.querySelector('.card-delete-btn');
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteTaskFromKanban(task.id);
    });

    return card;
}

// Delete a task from Kanban view
function deleteTaskFromKanban(id) {
    const cardElement = document.querySelector(`.kanban-card[data-id="${id}"]`);
    if (cardElement) {
        cardElement.classList.add('removing');
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            renderKanbanBoard();
        }, 300);
    }
}
