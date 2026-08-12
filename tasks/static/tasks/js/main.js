// TaskFlow Client Application Script
document.addEventListener('DOMContentLoaded', () => {
    // CSRF Cookie Helper Function (as specified in Django AJAX requirements)
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

    const csrftoken = getCookie('csrftoken');

    // DOM Elements
    const createTaskForm = document.getElementById('create-task-form');
    const taskListContainer = document.getElementById('task-list');
    const searchInput = document.getElementById('search-input');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const formSpinner = document.getElementById('form-spinner');
    const submitBtnText = document.querySelector('#btn-submit-task .btn-text');

    // Stats Elements
    const statTotal = document.getElementById('stat-total');
    const statCompleted = document.getElementById('stat-completed');
    const statPending = document.getElementById('stat-pending');
    const statRate = document.getElementById('stat-rate');
    const progressFill = document.getElementById('progress-fill');

    // Modal Elements
    const detailModal = document.getElementById('detail-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalCloseActionBtn = document.getElementById('modal-close-action-btn');
    const modalCompleteToggleBtn = document.getElementById('modal-complete-toggle-btn');
    const modalTitle = document.getElementById('modal-task-title');
    const modalPriorityBadge = document.getElementById('modal-priority-badge');
    const modalStatusTag = document.getElementById('modal-task-status');
    const modalDueDate = document.getElementById('modal-task-duedate');
    const modalCreated = document.getElementById('modal-task-created');
    const modalDesc = document.getElementById('modal-task-description');
    
    let activeModalTaskId = null;
    let currentFilter = 'all';

    // Toast Notification System
    function showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = 'ℹ️';
        if (type === 'success') icon = '✅';
        if (type === 'error') icon = '⚠️';

        toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'fadeOutRight 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards';
            setTimeout(() => toast.remove(), 300);
        }, 3200);
    }

    // Live Stats Updater
    function updateStats(stats) {
        if (!stats) return;
        statTotal.textContent = stats.total;
        statCompleted.textContent = stats.completed;
        statPending.textContent = stats.pending;
        statRate.textContent = `${stats.rate}%`;
        progressFill.style.width = `${stats.rate}%`;
    }

    // Helper: Create HTML element for a task card
    function renderTaskCardHtml(task) {
        const isCompleted = task.is_completed;
        const statusStr = isCompleted ? 'completed' : 'pending';
        const priorityTitle = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
        
        const dueHtml = task.due_date ? 
            `<span class="meta-item date-badge">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                Due: ${task.due_date}
            </span>` : '';

        const descHtml = task.description ? 
            `<p class="task-desc">${escapeHtml(task.description)}</p>` : '';

        return `
        <div class="task-card glass-card ${isCompleted ? 'completed' : ''}" id="task-card-${task.id}" data-status="${statusStr}" data-priority="${task.priority}">
            <div class="task-card-main">
                <button class="complete-checkbox-btn" data-id="${task.id}" title="Toggle Completion Status" aria-label="Mark completed toggle">
                    <span class="checkbox-inner">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12"/>
                        </svg>
                    </span>
                </button>
                <div class="task-content">
                    <h3 class="task-title">${escapeHtml(task.title)}</h3>
                    ${descHtml}
                    <div class="task-meta">
                        ${dueHtml}
                        <span class="meta-item priority-badge priority-${task.priority}">
                            ${priorityTitle}
                        </span>
                        <span class="meta-item status-tag">
                            ${isCompleted ? 'Completed' : 'Pending'}
                        </span>
                    </div>
                </div>
            </div>
            <div class="task-card-actions">
                <button class="action-btn view-btn" data-id="${task.id}" title="View Task Details">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    Details
                </button>
                <button class="action-btn delete-btn" data-id="${task.id}" title="Delete Task">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                </button>
            </div>
        </div>`;
    }

    function escapeHtml(text) {
        if (!text) return '';
        const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    function checkEmptyState() {
        const visibleCards = taskListContainer.querySelectorAll('.task-card:not(.hidden)');
        let emptyStateEl = document.getElementById('empty-state');

        if (visibleCards.length === 0) {
            if (!emptyStateEl) {
                emptyStateEl = document.createElement('div');
                emptyStateEl.className = 'empty-state glass-card';
                emptyStateEl.id = 'empty-state';
                emptyStateEl.innerHTML = `
                    <div class="empty-icon">📋</div>
                    <h3 class="empty-title">No tasks found</h3>
                    <p class="empty-text">Create a new task using the form on the left!</p>`;
                taskListContainer.appendChild(emptyStateEl);
            }
            emptyStateEl.classList.remove('hidden');
        } else if (emptyStateEl) {
            emptyStateEl.classList.add('hidden');
        }
    }

    // Search and Filter Logic
    function applyFilterAndSearch() {
        const query = searchInput.value.toLowerCase().trim();
        const cards = taskListContainer.querySelectorAll('.task-card');

        cards.forEach(card => {
            const title = card.querySelector('.task-title')?.textContent.toLowerCase() || '';
            const desc = card.querySelector('.task-desc')?.textContent.toLowerCase() || '';
            const status = card.dataset.status;

            const matchesFilter = (currentFilter === 'all') || (status === currentFilter);
            const matchesQuery = !query || title.includes(query) || desc.includes(query);

            if (matchesFilter && matchesQuery) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        });

        checkEmptyState();
    }

    // Filter Buttons Listener
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            applyFilterAndSearch();
        });
    });

    // Search Input Listener
    if (searchInput) {
        searchInput.addEventListener('input', applyFilterAndSearch);
    }

    // AJAX 1: Create Task via fetch()
    if (createTaskForm) {
        createTaskForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const titleVal = document.getElementById('task-title-input').value.trim();
            if (!titleVal) {
                showToast('Please enter a task title', 'error');
                return;
            }

            formSpinner.classList.remove('hidden');
            submitBtnText.style.opacity = '0.5';

            const formData = new FormData(createTaskForm);

            fetch(createTaskForm.action, {
                method: 'POST',
                headers: {
                    'X-CSRFToken': csrftoken || getCookie('csrftoken')
                },
                body: formData
            })
            .then(res => res.json())
            .then(data => {
                formSpinner.classList.add('hidden');
                submitBtnText.style.opacity = '1';

                if (data.status === 'success') {
                    showToast(data.message || 'Task added successfully!', 'success');
                    createTaskForm.reset();

                    // Remove empty state if present
                    const emptyState = document.getElementById('empty-state');
                    if (emptyState) emptyState.remove();

                    // Insert new task card at beginning of task list
                    const tempDiv = document.createElement('div');
                    tempDiv.innerHTML = renderTaskCardHtml(data.task);
                    const newCard = tempDiv.firstElementChild;
                    taskListContainer.prepend(newCard);

                    updateStats(data.stats);
                    applyFilterAndSearch();
                } else {
                    showToast(data.errors || 'Failed to create task.', 'error');
                }
            })
            .catch(err => {
                formSpinner.classList.add('hidden');
                submitBtnText.style.opacity = '1';
                console.error('Task creation AJAX error:', err);
                showToast('An error occurred while creating task.', 'error');
            });
        });
    }

    // AJAX Event Delegation for Task Completion Toggle, View Details, Delete
    taskListContainer.addEventListener('click', (e) => {
        const target = e.target;

        // Toggle Complete Button clicked
        const completeBtn = target.closest('.complete-checkbox-btn');
        if (completeBtn) {
            const taskId = completeBtn.dataset.id;
            toggleTaskComplete(taskId);
            return;
        }

        // View Details Button clicked
        const viewBtn = target.closest('.view-btn');
        if (viewBtn) {
            const taskId = viewBtn.dataset.id;
            fetchTaskDetails(taskId);
            return;
        }

        // Delete Button clicked
        const deleteBtn = target.closest('.delete-btn');
        if (deleteBtn) {
            const taskId = deleteBtn.dataset.id;
            deleteTask(taskId);
            return;
        }
    });

    // AJAX 2: Toggle Task Complete via POST fetch(`/complete/${id}/`)
    function toggleTaskComplete(id) {
        fetch(`/complete/${id}/`, {
            method: 'POST',
            headers: {
                'X-CSRFToken': csrftoken || getCookie('csrftoken'),
                'Content-Type': 'application/json'
            }
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                showToast(data.message, 'success');

                const card = document.getElementById(`task-card-${id}`);
                if (card) {
                    if (data.task.is_completed) {
                        card.classList.add('completed');
                        card.dataset.status = 'completed';
                        card.querySelector('.status-tag').textContent = 'Completed';
                    } else {
                        card.classList.remove('completed');
                        card.dataset.status = 'pending';
                        card.querySelector('.status-tag').textContent = 'Pending';
                    }
                }

                if (activeModalTaskId == id && !detailModal.classList.contains('hidden')) {
                    updateModalState(data.task);
                }

                updateStats(data.stats);
                applyFilterAndSearch();
            } else {
                showToast('Failed to update task status.', 'error');
            }
        })
        .catch(err => {
            console.error('Complete task error:', err);
            showToast('Network error updating task.', 'error');
        });
    }

    // AJAX 3: Delete Task via POST fetch(`/delete/${id}/`)
    function deleteTask(id) {
        if (!confirm('Are you sure you want to delete this task?')) return;

        fetch(`/delete/${id}/`, {
            method: 'POST',
            headers: {
                'X-CSRFToken': csrftoken || getCookie('csrftoken'),
                'Content-Type': 'application/json'
            }
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                showToast(data.message, 'info');
                
                const card = document.getElementById(`task-card-${id}`);
                if (card) {
                    card.style.transform = 'scale(0.9)';
                    card.style.opacity = '0';
                    setTimeout(() => {
                        card.remove();
                        checkEmptyState();
                    }, 250);
                }

                updateStats(data.stats);
            } else {
                showToast('Failed to delete task.', 'error');
            }
        })
        .catch(err => {
            console.error('Delete task error:', err);
            showToast('Network error deleting task.', 'error');
        });
    }

    // AJAX 4: Fetch Task Details via GET fetch(`/task/${id}/`)
    function fetchTaskDetails(id) {
        fetch(`/task/${id}/`, {
            method: 'GET',
            headers: {
                'X-CSRFToken': csrftoken || getCookie('csrftoken')
            }
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                activeModalTaskId = data.task.id;
                updateModalState(data.task);
                detailModal.classList.remove('hidden');
            } else {
                showToast('Could not load task details.', 'error');
            }
        })
        .catch(err => {
            console.error('Fetch task detail error:', err);
            showToast('Network error fetching details.', 'error');
        });
    }

    function updateModalState(task) {
        modalTitle.textContent = task.title;
        modalPriorityBadge.textContent = task.priority.toUpperCase();
        modalPriorityBadge.className = `priority-badge priority-${task.priority}`;
        modalStatusTag.textContent = task.is_completed ? 'Completed' : 'Pending';
        modalDueDate.textContent = task.due_date || 'No due date set';
        modalCreated.textContent = task.created_at || '-';
        modalDesc.textContent = task.description || 'No description provided.';
        modalCompleteToggleBtn.textContent = task.is_completed ? 'Mark Pending' : 'Mark Complete';
    }

    // Modal Close handlers
    function closeModal() {
        detailModal.classList.add('hidden');
        activeModalTaskId = null;
    }

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalCloseActionBtn) modalCloseActionBtn.addEventListener('click', closeModal);
    if (detailModal) {
        detailModal.addEventListener('click', (e) => {
            if (e.target === detailModal) closeModal();
        });
    }

    if (modalCompleteToggleBtn) {
        modalCompleteToggleBtn.addEventListener('click', () => {
            if (activeModalTaskId) {
                toggleTaskComplete(activeModalTaskId);
            }
        });
    }
});
