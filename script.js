// TaskNotepad v1.0 - Elias Gonzalez
// Criterio demostrado: localStorage, manipulación del DOM, eventos, y exportación de datos

let tasks = [];

// Cargar tareas guardadas al iniciar
function loadTasks() {
    const saved = localStorage.getItem('taskNotepad');
    if (saved) {
        tasks = JSON.parse(saved);
    }
    renderTasks();
}

// Guardar tareas automáticamente
function saveTasks() {
    localStorage.setItem('taskNotepad', JSON.stringify(tasks));
    updatePendingCount();
}

// Actualizar contador de pendientes
function updatePendingCount() {
    const pending = tasks.filter(task => !task.completed).length;
    document.getElementById('pendingCount').innerText = pending;
}

// Renderizar lista de tareas
function renderTasks() {
    const list = document.getElementById('taskList');
    list.innerHTML = '';
    
    if (tasks.length === 0) {
        list.innerHTML = '<li class="empty-message">📭 No hay tareas. Agrega una arriba.</li>';
        return;
    }
    
    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        if (task.completed) li.classList.add('completed');
        
        li.innerHTML = `
            <input type="checkbox" class="task-check" ${task.completed ? 'checked' : ''} data-index="${index}">
            <span class="task-text">${escapeHtml(task.text)}</span>
            <button class="edit-btn" data-index="${index}">✏️</button>
            <button class="delete-btn" data-index="${index}">🗑️</button>
        `;
        
        list.appendChild(li);
    });
    
    // Agregar eventos a los nuevos elementos
    document.querySelectorAll('.task-check').forEach(cb => {
        cb.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            tasks[idx].completed = e.target.checked;
            saveTasks();
            renderTasks();
        });
    });
    
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = btn.getAttribute('data-index');
            const newText = prompt('Editar tarea:', tasks[idx].text);
            if (newText && newText.trim()) {
                tasks[idx].text = newText.trim();
                saveTasks();
                renderTasks();
            }
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = btn.getAttribute('data-index');
            tasks.splice(idx, 1);
            saveTasks();
            renderTasks();
        });
    });
}

// Helper para evitar XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Agregar nueva tarea
function addTask() {
    const input = document.getElementById('taskInput');
    const text = input.value.trim();
    if (text === '') return;
    
    tasks.push({
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    });
    
    input.value = '';
    saveTasks();
    renderTasks();
}

// Limpiar todas las tareas
function clearAllTasks() {
    if (confirm('¿Eliminar TODAS las tareas? Esta acción no se puede deshacer.')) {
        tasks = [];
        saveTasks();
        renderTasks();
    }
}

// Exportar backup en formato JSON
function exportBackup() {
    const dataStr = JSON.stringify(tasks, null, 2);
    const blob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tasknotepad_backup_${new Date().toISOString().slice(0,19)}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// Event listeners
document.getElementById('addBtn').addEventListener('click', addTask);
document.getElementById('taskInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});
document.getElementById('clearAllBtn').addEventListener('click', clearAllTasks);
document.getElementById('saveBackupBtn').addEventListener('click', exportBackup);

// Inicializar
loadTasks();