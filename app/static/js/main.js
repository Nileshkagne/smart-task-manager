/* ═══════════════════════════════════════════════════════════════════
   Smart Task Manager — Frontend JavaScript
   REST API + WebSocket real-time + task rendering
   ═══════════════════════════════════════════════════════════════════ */

// ── WebSocket Connection ─────────────────────────────────────────────
const socket = io();
let pendingDeleteId = null;

socket.on('connect', function () {
    console.log('✅ WebSocket connected');
    socket.emit('join');
});

socket.on('task_update', function (data) {
    console.log('📡 Real-time update:', data);
    showNotification(data.action, data.task.title);
    loadTasks();
});

// ── Notification ─────────────────────────────────────────────────────
function showNotification(action, title) {
    const el = document.getElementById('notification');
    const messages = {
        'added':   '✅ Task added: "' + title + '"',
        'updated': '✏️ Task updated: "' + title + '"',
        'deleted': '🗑️ Task deleted: "' + title + '"',
    };
    el.textContent = messages[action] || 'Task ' + action;
    el.classList.remove('hidden');
    clearTimeout(el._timer);
    el._timer = setTimeout(function () {
        el.classList.add('hidden');
    }, 3500);
}

// ── Load Tasks (GET /api/tasks) ──────────────────────────────────────
async function loadTasks() {
    try {
        const response = await fetch('/api/tasks');
        if (!response.ok) throw new Error('Failed to load');
        const data = await response.json();
        renderTasks(data.tasks);
        updateAnalytics(data.tasks);
    } catch (err) {
        console.error('Error loading tasks:', err);
        document.getElementById('taskList').innerHTML =
            '<p class="empty-text"><span>⚠️</span>Failed to load tasks. Please refresh the page.</p>';
    }
}

// ── Render Tasks ─────────────────────────────────────────────────────
function renderTasks(tasks) {
    const container = document.getElementById('taskList');

    if (!tasks || tasks.length === 0) {
        container.innerHTML = '<p class="empty-text"><span>📭</span>No tasks yet. Add your first task above!</p>';
        return;
    }

    let html = '';
    for (let i = 0; i < tasks.length; i++) {
        var task = tasks[i];
        var isCompleted = task.status === 'Completed';
        var taskJson = JSON.stringify(task).replace(/'/g, '&#39;').replace(/"/g, '&quot;');

        html += '<div class="task-card' + (isCompleted ? ' completed' : '') + '" id="task-' + task.id + '">';
        html += '  <div class="task-info">';
        html += '    <div class="task-title">' + escapeHtml(task.title) + '</div>';
        if (task.description) {
            html += '    <div class="task-desc">' + escapeHtml(task.description) + '</div>';
        }
        html += '    <div class="task-meta">';
        html += '      <span class="badge badge-' + task.priority.toLowerCase() + '">' + getPriorityEmoji(task.priority) + ' ' + task.priority + '</span>';
        html += '      <span class="badge badge-' + getStatusClass(task.status) + '">' + getStatusEmoji(task.status) + ' ' + task.status + '</span>';
        html += '      <span class="badge badge-date">📅 ' + task.created_date + '</span>';
        html += '    </div>';
        html += '  </div>';
        html += '  <div class="task-actions">';
        html += '    <button class="btn btn-secondary btn-sm" onclick="openEditModal(' + taskJson + ')">✏️ Edit</button>';
        html += '    <button class="btn btn-danger btn-sm" onclick="openDeleteConfirm(' + task.id + ', \'' + escapeHtml(task.title).replace(/'/g, "\\'") + '\')">🗑️</button>';
        html += '  </div>';
        html += '</div>';
    }
    container.innerHTML = html;
}

// ── Update Analytics ─────────────────────────────────────────────────
function updateAnalytics(tasks) {
    var total = tasks.length;
    var completed = 0;
    var pending = 0;
    for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].status === 'Completed') completed++;
        if (tasks[i].status === 'Pending') pending++;
    }
    var pct = total > 0 ? ((completed / total) * 100).toFixed(1) : '0.0';

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-completed').textContent = completed;
    document.getElementById('stat-pending').textContent = pending;
    document.getElementById('stat-percentage').textContent = pct + '%';

    var fill = document.querySelector('.progress-fill');
    if (fill) fill.style.width = pct + '%';
}

// ── Add Task (POST /api/tasks) ───────────────────────────────────────
document.getElementById('addTaskForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    var titleInput = document.getElementById('taskTitle');
    var title = titleInput.value.trim();
    if (!title) {
        titleInput.focus();
        return;
    }

    var payload = {
        title: title,
        description: document.getElementById('taskDescription').value.trim(),
        priority: document.getElementById('taskPriority').value,
        status: document.getElementById('taskStatus').value,
    };

    try {
        var response = await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (response.ok) {
            document.getElementById('taskTitle').value = '';
            document.getElementById('taskDescription').value = '';
            document.getElementById('taskPriority').value = 'Medium';
            document.getElementById('taskStatus').value = 'Pending';
            loadTasks();
        } else {
            var err = await response.json();
            showNotification('error', err.error || 'Failed to add task');
        }
    } catch (err) {
        console.error('Error adding task:', err);
    }
});

// ── Delete Task — Custom Confirmation ────────────────────────────────
function openDeleteConfirm(taskId, taskTitle) {
    pendingDeleteId = taskId;
    document.getElementById('deleteTaskName').textContent = 'Delete "' + taskTitle + '"? This cannot be undone.';
    document.getElementById('deleteConfirm').classList.remove('hidden');
}

function closeDeleteConfirm() {
    pendingDeleteId = null;
    document.getElementById('deleteConfirm').classList.add('hidden');
}

async function confirmDelete() {
    if (!pendingDeleteId) return;

    try {
        var response = await fetch('/api/tasks/' + pendingDeleteId, {
            method: 'DELETE',
        });
        if (response.ok) {
            closeDeleteConfirm();
            loadTasks();
        } else {
            showNotification('error', 'Failed to delete task');
        }
    } catch (err) {
        console.error('Error deleting task:', err);
    }
}

// ── Edit Task Modal ──────────────────────────────────────────────────
function openEditModal(task) {
    document.getElementById('editTaskId').value = task.id;
    document.getElementById('editTitle').value = task.title;
    document.getElementById('editDescription').value = task.description || '';
    document.getElementById('editPriority').value = task.priority;
    document.getElementById('editStatus').value = task.status;
    document.getElementById('editModal').classList.remove('hidden');
}

function closeEditModal() {
    document.getElementById('editModal').classList.add('hidden');
}

document.getElementById('editTaskForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    var taskId = document.getElementById('editTaskId').value;
    var payload = {
        title: document.getElementById('editTitle').value.trim(),
        description: document.getElementById('editDescription').value.trim(),
        priority: document.getElementById('editPriority').value,
        status: document.getElementById('editStatus').value,
    };

    if (!payload.title) {
        document.getElementById('editTitle').focus();
        return;
    }

    try {
        var response = await fetch('/api/tasks/' + taskId, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (response.ok) {
            closeEditModal();
            loadTasks();
        } else {
            var err = await response.json();
            showNotification('error', err.error || 'Failed to update task');
        }
    } catch (err) {
        console.error('Error updating task:', err);
    }
});

// ── Close modals with Escape key ─────────────────────────────────────
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        closeEditModal();
        closeDeleteConfirm();
    }
});

// ── Helpers ──────────────────────────────────────────────────────────
function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function getStatusClass(status) {
    if (status === 'Pending') return 'pending';
    if (status === 'In Progress') return 'progress';
    if (status === 'Completed') return 'completed';
    return 'pending';
}

function getPriorityEmoji(p) {
    if (p === 'Low') return '🟢';
    if (p === 'Medium') return '🟡';
    if (p === 'High') return '🔴';
    return '🟡';
}

function getStatusEmoji(s) {
    if (s === 'Pending') return '⏳';
    if (s === 'In Progress') return '🔄';
    if (s === 'Completed') return '✅';
    return '⏳';
}

// ── Initialize ───────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', loadTasks);
