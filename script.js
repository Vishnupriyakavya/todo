// Todo App JavaScript
class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentFilter = 'all';
        this.editingId = null;
        
        this.initializeElements();
        this.bindEvents();
        this.render();
        this.updateStats();
    }

    initializeElements() {
        // Form elements
        this.todoForm = document.getElementById('todoForm');
        this.todoInput = document.getElementById('todoInput');
        
        // List elements
        this.todoList = document.getElementById('todoList');
        this.emptyState = document.getElementById('emptyState');
        
        // Stats elements
        this.totalTasks = document.getElementById('totalTasks');
        this.completedTasks = document.getElementById('completedTasks');
        this.pendingTasks = document.getElementById('pendingTasks');
        
        // Filter elements
        this.filterBtns = document.querySelectorAll('.filter-btn');
        
        // Action buttons
        this.clearCompletedBtn = document.getElementById('clearCompleted');
        this.clearAllBtn = document.getElementById('clearAll');
        
        // Modal elements
        this.editModal = document.getElementById('editModal');
        this.editForm = document.getElementById('editForm');
        this.editInput = document.getElementById('editInput');
        this.closeModalBtn = document.getElementById('closeModal');
        this.cancelEditBtn = document.getElementById('cancelEdit');
    }

    bindEvents() {
        // Form submission
        this.todoForm.addEventListener('submit', (e) => this.handleAddTodo(e));
        
        // Filter buttons
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilter(e));
        });
        
        // Action buttons
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
        this.clearAllBtn.addEventListener('click', () => this.clearAll());
        
        // Modal events
        this.editForm.addEventListener('submit', (e) => this.handleEditSubmit(e));
        this.closeModalBtn.addEventListener('click', () => this.closeModal());
        this.cancelEditBtn.addEventListener('click', () => this.closeModal());
        
        // Close modal on outside click
        this.editModal.addEventListener('click', (e) => {
            if (e.target === this.editModal) {
                this.closeModal();
            }
        });
        
        // Close modal on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.editModal.classList.contains('show')) {
                this.closeModal();
            }
        });
    }

    handleAddTodo(e) {
        e.preventDefault();
        const text = this.todoInput.value.trim();
        
        if (text) {
            const todo = {
                id: Date.now(),
                text: text,
                completed: false,
                createdAt: new Date().toISOString()
            };
            
            this.todos.unshift(todo);
            this.saveToStorage();
            this.render();
            this.updateStats();
            
            // Clear input and focus
            this.todoInput.value = '';
            this.todoInput.focus();
            
            // Show success animation
            this.showSuccessAnimation();
        }
    }

    handleFilter(e) {
        const filter = e.target.dataset.filter;
        
        // Update active filter button
        this.filterBtns.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        
        this.currentFilter = filter;
        this.render();
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveToStorage();
            this.render();
            this.updateStats();
        }
    }

    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            this.editingId = id;
            this.editInput.value = todo.text;
            this.editInput.focus();
            this.editInput.select();
            this.openModal();
        }
    }

    handleEditSubmit(e) {
        e.preventDefault();
        const text = this.editInput.value.trim();
        
        if (text && this.editingId) {
            const todo = this.todos.find(t => t.id === this.editingId);
            if (todo) {
                todo.text = text;
                this.saveToStorage();
                this.render();
                this.closeModal();
            }
        }
    }

    deleteTodo(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.todos = this.todos.filter(t => t.id !== id);
            this.saveToStorage();
            this.render();
            this.updateStats();
        }
    }

    clearCompleted() {
        if (confirm('Are you sure you want to clear all completed tasks?')) {
            this.todos = this.todos.filter(t => !t.completed);
            this.saveToStorage();
            this.render();
            this.updateStats();
        }
    }

    clearAll() {
        if (confirm('Are you sure you want to clear all tasks? This action cannot be undone.')) {
            this.todos = [];
            this.saveToStorage();
            this.render();
            this.updateStats();
        }
    }

    openModal() {
        this.editModal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        this.editModal.classList.remove('show');
        document.body.style.overflow = '';
        this.editingId = null;
        this.editInput.value = '';
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'completed':
                return this.todos.filter(t => t.completed);
            case 'pending':
                return this.todos.filter(t => !t.completed);
            default:
                return this.todos;
        }
    }

    render() {
        const filteredTodos = this.getFilteredTodos();
        
        if (filteredTodos.length === 0) {
            this.todoList.style.display = 'none';
            this.emptyState.style.display = 'block';
        } else {
            this.todoList.style.display = 'block';
            this.emptyState.style.display = 'none';
            
            this.todoList.innerHTML = filteredTodos.map(todo => this.createTodoElement(todo)).join('');
            
            // Bind events to newly created elements
            this.bindTodoEvents();
        }
        
        // Show/hide action buttons
        const hasCompleted = this.todos.some(t => t.completed);
        const hasTodos = this.todos.length > 0;
        
        this.clearCompletedBtn.style.display = hasCompleted ? 'block' : 'none';
        this.clearAllBtn.style.display = hasTodos ? 'block' : 'none';
    }

    createTodoElement(todo) {
        const completedClass = todo.completed ? 'completed' : '';
        const checkedClass = todo.completed ? 'checked' : '';
        
        return `
            <li class="todo-item ${completedClass}" data-id="${todo.id}">
                <div class="todo-checkbox ${checkedClass}" data-id="${todo.id}">
                    ${todo.completed ? '✓' : ''}
                </div>
                <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                <div class="todo-actions">
                    <button class="action-btn edit-btn" data-id="${todo.id}" title="Edit task">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                    <button class="action-btn delete-btn" data-id="${todo.id}" title="Delete task">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3,6 5,6 21,6"></polyline>
                            <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"></path>
                        </svg>
                    </button>
                </div>
            </li>
        `;
    }

    bindTodoEvents() {
        // Checkbox events
        document.querySelectorAll('.todo-checkbox').forEach(checkbox => {
            checkbox.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.dataset.id);
                this.toggleTodo(id);
            });
        });
        
        // Edit button events
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.dataset.id);
                this.editTodo(id);
            });
        });
        
        // Delete button events
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.dataset.id);
                this.deleteTodo(id);
            });
        });
    }

    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;
        const pending = total - completed;
        
        this.totalTasks.textContent = total;
        this.completedTasks.textContent = completed;
        this.pendingTasks.textContent = pending;
    }

    saveToStorage() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showSuccessAnimation() {
        // Add a subtle success animation
        const addBtn = document.querySelector('.add-btn');
        addBtn.style.transform = 'scale(1.1)';
        setTimeout(() => {
            addBtn.style.transform = '';
        }, 200);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});

// Add some sample todos for demonstration (remove in production)
if (localStorage.getItem('todos') === null) {
    const sampleTodos = [
        {
            id: Date.now() - 3000,
            text: 'Welcome to your Todo App!',
            completed: false,
            createdAt: new Date().toISOString()
        },
        {
            id: Date.now() - 2000,
            text: 'Click the checkbox to mark as complete',
            completed: true,
            createdAt: new Date().toISOString()
        },
        {
            id: Date.now() - 1000,
            text: 'Use the edit button to modify tasks',
            completed: false,
            createdAt: new Date().toISOString()
        }
    ];
    localStorage.setItem('todos', JSON.stringify(sampleTodos));
}
