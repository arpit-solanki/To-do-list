// Get elements
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");
const dateInput = document.getElementById("dateInput");
const addBtn = document.getElementById("addBtn");

const searchInput = document.getElementById("searchInput");
const filterInput = document.getElementById("filterInput");

const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const themeBtn = document.getElementById("themeBtn");


// Load tasks from LocalStorage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];


// Save tasks to LocalStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// Add Task
addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        addTask();
    }
});


function addTask() {

    const title = taskInput.value.trim();

    // Validation
    if (title === "") {
        alert("Please enter a task.");
        taskInput.focus();
        return;
    }

    const task = {
        id: Date.now(),
        title: title,
        category: categoryInput.value,
        priority: priorityInput.value,
        dueDate: dateInput.value,
        completed: false
    };

    tasks.push(task);

    saveTasks();

    // Clear form
    taskInput.value = "";
    dateInput.value = "";
    priorityInput.value = "Medium";
    categoryInput.value = "Personal";

    renderTasks();
}


// Display Tasks
function renderTasks() {

    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();
    const filter = filterInput.value;

    let filteredTasks = tasks.filter(function(task) {

        const matchesSearch =
            task.title.toLowerCase().includes(searchText);

        let matchesFilter = true;

        if (filter === "pending") {
            matchesFilter = !task.completed;
        }

        if (filter === "completed") {
            matchesFilter = task.completed;
        }

        if (filter === "high") {
            matchesFilter = task.priority === "High";
        }

        return matchesSearch && matchesFilter;
    });


    // Empty message
    if (filteredTasks.length === 0) {
        emptyMessage.style.display = "block";
    } else {
        emptyMessage.style.display = "none";
    }


    filteredTasks.forEach(function(task) {

        const li = document.createElement("li");

        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }


        let priorityClass = "";

        if (task.priority === "High") {
            priorityClass = "priority-high";
        } else if (task.priority === "Medium") {
            priorityClass = "priority-medium";
        } else {
            priorityClass = "priority-low";
        }


        li.innerHTML = `

            <div class="task-info">

                <div class="task-title">
                    ${escapeHTML(task.title)}
                </div>

                <div class="task-details">

                    <span class="badge">
                        ${escapeHTML(task.category)}
                    </span>

                    <span class="badge ${priorityClass}">
                        ${escapeHTML(task.priority)}
                    </span>

                    ${
                        task.dueDate
                        ? `<span class="badge">
                            📅 ${task.dueDate}
                           </span>`
                        : ""
                    }

                    <span class="badge">
                        ${task.completed ? "Completed" : "Pending"}
                    </span>

                </div>

            </div>

            <div class="task-actions">

                <button
                    class="complete-btn"
                    onclick="toggleTask(${task.id})">
                    ${task.completed ? "↩ Undo" : "✓ Done"}
                </button>

                <button
                    class="edit-btn"
                    onclick="editTask(${task.id})">
                    ✎ Edit
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteTask(${task.id})">
                    🗑 Delete
                </button>

            </div>
        `;

        taskList.appendChild(li);
    });


    updateStatistics();
}


// Toggle Completed / Pending
function toggleTask(id) {

    tasks = tasks.map(function(task) {

        if (task.id === id) {
            task.completed = !task.completed;
        }

        return task;
    });

    saveTasks();
    renderTasks();
}


// Edit Task
function editTask(id) {

    const task = tasks.find(function(task) {
        return task.id === id;
    });

    if (!task) return;

    const newTitle = prompt(
        "Edit your task:",
        task.title
    );

    if (newTitle === null) {
        return;
    }

    const updatedTitle = newTitle.trim();

    if (updatedTitle === "") {
        alert("Task cannot be empty.");
        return;
    }

    task.title = updatedTitle;

    saveTasks();
    renderTasks();
}


// Delete Task
function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) {
        return;
    }

    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    saveTasks();
    renderTasks();
}


// Update Statistics
function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;
}


// Search
searchInput.addEventListener("input", function() {
    renderTasks();
});


// Filter
filterInput.addEventListener("change", function() {
    renderTasks();
});


// Dark Mode
themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        themeBtn.textContent = "☀️ Light Mode";

        localStorage.setItem("theme", "dark");

    } else {

        themeBtn.textContent = "🌙 Dark Mode";

        localStorage.setItem("theme", "light");
    }
});


// Load saved theme
function loadTheme() {

    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "dark") {

        document.body.classList.add("dark");
        themeBtn.textContent = "☀️ Light Mode";

    }
}


// Prevent HTML injection
function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
}


// Initial render
loadTheme();
renderTasks();