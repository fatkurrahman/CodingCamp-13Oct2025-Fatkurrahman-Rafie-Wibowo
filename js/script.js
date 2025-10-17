const form = document.getElementById("todo-form");
const taskInput = document.getElementById("task");
const dateInput = document.getElementById("date");
const todoList = document.getElementById("todo-list");
const filterInput = document.getElementById("filter");
const clearAllBtn = document.getElementById("clear-all");
const sortSelect = document.getElementById("sort");
const toast = document.getElementById("toast");

const totalCount = document.getElementById("total-count");
const doneCount = document.getElementById("done-count");
const pendingCount = document.getElementById("pending-count");
const progressBar = document.querySelector(".progress");

let todos = JSON.parse(localStorage.getItem("todos")) || [];

document.addEventListener("DOMContentLoaded", renderTodos);

// add
form.addEventListener("submit", e => {
  e.preventDefault();
  const task = taskInput.value.trim();
  const date = dateInput.value;
  if (!task || !date) return showToast("⚠️ Please fill all fields!");

  const newTodo = {
    id: Date.now(),
    task,
    date,
    completed: false
  };

  todos.push(newTodo);
  saveAndRender();
  showToast("✅ Task added!");
  form.reset();
});

// render
function renderTodos() {
  todoList.innerHTML = "";

  todos.sort((a, b) =>
    sortSelect.value === "asc"
      ? new Date(a.date) - new Date(b.date)
      : new Date(b.date) - new Date(a.date)
  );

  todos.forEach(todo => {
    const li = document.createElement("li");
    li.className = todo.completed ? "completed" : "";
    li.innerHTML = `
      <span>${todo.task} <small>${todo.date}</small></span>
      <div class="action">
        <button class="delete-btn">🗑</button>
        <input type="checkbox" ${todo.completed ? "checked" : ""}>
      </div>
    `;

    li.querySelector(".delete-btn").addEventListener("click", () => {
      todos = todos.filter(t => t.id !== todo.id);
      saveAndRender();
      showToast("🗑 Task deleted!");
    });

    li.querySelector("input").addEventListener("change", () => {
      todo.completed = !todo.completed;
      saveAndRender();
      showToast(todo.completed ? "🎉 Task completed!" : "↩️ Marked pending");
    });

    todoList.appendChild(li);
  });

  updateStats();
}

// stats
function updateStats() {
  const total = todos.length;
  const done = todos.filter(t => t.completed).length;
  const pending = total - done;

  totalCount.textContent = total;
  doneCount.textContent = done;
  pendingCount.textContent = pending;

  const percent = total ? (done / total) * 100 : 0;
  progressBar.style.width = `${percent}%`;
}

// filter
filterInput.addEventListener("input", () => {
  const text = filterInput.value.toLowerCase();
  document.querySelectorAll("#todo-list li").forEach(li => {
    const match = li.textContent.toLowerCase().includes(text);
    li.style.display = match ? "flex" : "none";
  });
});

// sort
sortSelect.addEventListener("change", renderTodos);

// clear all
clearAllBtn.addEventListener("click", () => {
  if (confirm("Delete all tasks?")) {
    todos = [];
    saveAndRender();
    showToast("🧹 All cleared!");
  }
});

// toast
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

// save
function saveAndRender() {
  localStorage.setItem("todos", JSON.stringify(todos));
  renderTodos();
}
