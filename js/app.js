const API = './api';

// --- Estado ---
let currentFilter = 'all';
let editingId = null;

// --- Referencias al DOM ---
const taskList     = document.getElementById('task-list');
const modalOverlay = document.getElementById('modal-overlay');
const modalTitle   = document.getElementById('modal-title');
const taskId       = document.getElementById('task-id');
const taskTitle    = document.getElementById('task-title');
const taskDesc     = document.getElementById('task-description');
const taskStatus   = document.getElementById('task-status');
const statusGroup  = document.getElementById('status-group');

// --- Inicialización ---
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    bindEvents();
});

// --- Eventos ---
function bindEvents() {
    document.getElementById('btn-new-task').addEventListener('click', openNewModal);
    document.getElementById('btn-close-modal').addEventListener('click', closeModal);
    document.getElementById('btn-cancel').addEventListener('click', closeModal);
    document.getElementById('btn-save').addEventListener('click', saveTask);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            loadTasks();
        });
    });
}

// --- Cargar tareas ---
async function loadTasks() {
    taskList.innerHTML = '<div class="loading">Cargando tareas...</div>';

    try {
        const res  = await fetch(`${API}/get_tasks.php?status=${currentFilter}`);
        const data = await res.json();

        if (data.error) throw new Error(data.error);

        if (data.length === 0) {
            taskList.innerHTML = '<div class="empty-state">No hay tareas aquí todavía 🎉</div>';
            return;
        }

        taskList.innerHTML = data.map(task => renderTask(task)).join('');
        bindTaskEvents();

    } catch (err) {
        taskList.innerHTML = `<div class="empty-state">Error al cargar las tareas: ${err.message}</div>`;
    }
}

// --- Renderizar una tarea ---
function renderTask(task) {
    const labels = {
        pending:     'Pendiente',
        in_progress: 'En progreso',
        completed:   'Completada'
    };

    return `
        <div class="task-card ${task.status}" data-id="${task.id}">
            <div class="task-content">
                <p class="task-title">${escapeHtml(task.title)}</p>
                ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
                <div class="task-meta">
                    <span class="badge badge-${task.status}">${labels[task.status]}</span>
                </div>
            </div>
            <div class="task-actions">
                <button class="btn-icon edit" data-id="${task.id}" title="Editar">✏️</button>
                <button class="btn-icon delete" data-id="${task.id}" title="Eliminar">🗑️</button>
            </div>
        </div>
    `;
}

// --- Eventos de las tarjetas ---
function bindTaskEvents() {
    document.querySelectorAll('.btn-icon.edit').forEach(btn => {
        btn.addEventListener('click', () => openEditModal(btn.dataset.id));
    });
    document.querySelectorAll('.btn-icon.delete').forEach(btn => {
        btn.addEventListener('click', () => deleteTask(btn.dataset.id));
    });
}

// --- Modal: nueva tarea ---
function openNewModal() {
    editingId = null;
    modalTitle.textContent = 'Nueva tarea';
    taskId.value = '';
    taskTitle.value = '';
    taskDesc.value = '';
    taskTitle.classList.remove('error');
    statusGroup.style.display = 'none';
    modalOverlay.classList.add('open');
    taskTitle.focus();
}

// --- Modal: editar tarea ---
async function openEditModal(id) {
    try {
        const res   = await fetch(`${API}/get_tasks.php?status=all`);
        const tasks = await res.json();
        const task  = tasks.find(t => t.id == id);
        if (!task) return;

        editingId = id;
        modalTitle.textContent = 'Editar tarea';
        taskId.value     = task.id;
        taskTitle.value  = task.title;
        taskDesc.value   = task.description || '';
        taskStatus.value = task.status;
        taskTitle.classList.remove('error');
        statusGroup.style.display = 'flex';
        modalOverlay.classList.add('open');
        taskTitle.focus();

    } catch (err) {
        alert('No se pudo cargar la tarea');
    }
}

// --- Cerrar modal ---
function closeModal() {
    modalOverlay.classList.remove('open');
    editingId = null;
}

// --- Guardar tarea (crear o editar) ---
async function saveTask() {
    const title = taskTitle.value.trim();

    if (!title) {
        taskTitle.classList.add('error');
        taskTitle.focus();
        return;
    }

    const payload = {
        title,
        description: taskDesc.value.trim(),
        status:      editingId ? taskStatus.value : 'pending'
    };

    const endpoint = editingId
        ? `${API}/update_task.php`
        : `${API}/create_task.php`;

    if (editingId) payload.id = editingId;

    try {
        const res  = await fetch(endpoint, {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify(payload)
        });
        const data = await res.json();

        if (data.error) throw new Error(data.error);

        closeModal();
        loadTasks();

    } catch (err) {
        alert(`Error al guardar: ${err.message}`);
    }
}

// --- Eliminar tarea ---
async function deleteTask(id) {
    if (!confirm('¿Eliminar esta tarea?')) return;

    try {
        const res  = await fetch(`${API}/delete_task.php`, {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ id })
        });
        const data = await res.json();

        if (data.error) throw new Error(data.error);

        loadTasks();

    } catch (err) {
        alert(`Error al eliminar: ${err.message}`);
    }
}

// --- Utilidad: escapar HTML para evitar XSS ---
function escapeHtml(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}