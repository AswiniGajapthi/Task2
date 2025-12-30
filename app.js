// DOM Elements
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const clearCompletedBtn = document.getElementById('clearCompleted');
const filterButtons = document.querySelectorAll('.filter-btn');

// State
let tasks = [];
let currentFilter = 'all';
const API_BASE_URL = 'http://localhost:5000/api/tasks';

// Initialize the app
async function init() {
    await fetchTasks();
    setupEventListeners();
    renderTasks();
}

// Event Listeners
function setupEventListeners() {
    // Add task
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    // Filter tasks
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            currentFilter = button.dataset.filter;
            renderTasks();
        });
    });

    // Clear completed tasks
    clearCompletedBtn.addEventListener('click', clearCompletedTasks);
}

// API Functions
async function fetchTasks() {
    try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error('Failed to fetch tasks');
        tasks = await response.json();
        renderTasks();
    } catch (error) {
        console.error('Error fetching tasks:', error);
        alert('Failed to load tasks. Please try again later.');
    }
}

async function addTask() {
    const title = taskInput.value.trim();
    if (!title) return;

    try {
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ title, completed: false }),
        });

        if (!response.ok) throw new Error('Failed to add task');
        
        taskInput.value = '';
        await fetchTasks();
    } catch (error) {
        console.error('Error adding task:', error);
        alert('Failed to add task. Please try again.');
    }
}

async function toggleTaskCompletion(taskId, completed) {
    try {
        const response = await fetch(`${API_BASE_URL}/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ completed }),
        });

        if (!response.ok) throw new Error('Failed to update task');
        
        await fetchTasks();
    } catch (error) {
        console.error('Error updating task:', error);
        alert('Failed to update task. Please try again.');
    }
}

async function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/${taskId}`, {
            method: 'DELETE',
        });

        if (!response.ok) throw new Error('Failed to delete task');
        
        await fetchTasks();
    } catch (error) {
        console.error('Error deleting task:', error);
        alert('Failed to delete task. Please try again.');
    }
}

async function clearCompletedTasks() {
    try {
        // Get all completed tasks
        const completedTasks = tasks.filter(task => task.completed);
        
        // Delete each completed task
        for (const task of completedTasks) {
            await fetch(`${API_BASE_URL}/${task.id}`, {
                method: 'DELETE',
            });
        }
        
        await fetchTasks();
    } catch (error) {
        console.error('Error clearing completed tasks:', error);
        alert('Failed to clear completed tasks. Please try again.');
    }
}

// Render Functions
function renderTasks() {
    const filteredTasks = filterTasks();
    
    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<p class="no-tasks">No tasks found. Add one above!</p>';
    } else {
        taskList.innerHTML = filteredTasks.map(createTaskElement).join('');
    }
    
    updateTaskCount();
    
    // Add event listeners to the new elements
    document.querySelectorAll('.task-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', handleCheckboxChange);
    });
    
    document.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', handleDeleteClick);
    });
}

function filterTasks() {
    switch (currentFilter) {
        case 'active':
            return tasks.filter(task => !task.completed);
        case 'completed':
            return tasks.filter(task => task.completed);
        default:
            return [...tasks];
    }
}

function createTaskElement(task) {
    return `
        <li class="task-item" data-id="${task.id}">
            <input 
                type="checkbox" 
                class="task-checkbox" 
                ${task.completed ? 'checked' : ''}
                data-id="${task.id}"
            >
            <span class="task-text ${task.completed ? 'completed' : ''}">
                ${escapeHtml(task.title)}
            </span>
            <button class="delete-btn" data-id="${task.id}">
                <i class="fas fa-trash"></i>
            </button>
        </li>
    `;
}

function updateTaskCount() {
    const activeTasks = tasks.filter(task => !task.completed).length;
    taskCount.textContent = `${activeTasks} ${activeTasks === 1 ? 'task' : 'tasks'} left`;
}

// Event Handlers
function handleCheckboxChange(e) {
    const taskId = e.target.dataset.id;
    const completed = e.target.checked;
    toggleTaskCompletion(taskId, completed);
}

function handleDeleteClick(e) {
    const taskId = e.target.closest('.delete-btn').dataset.id;
    deleteTask(taskId);
}

// Helper Functions
function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Initialize the app when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', init);
