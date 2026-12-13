const sampleTasks = [
  { id: "1", title: "Research dashboard layouts", description: "Collect useful ideas for the main interface.", priority: "medium", status: "todo", date: "" },
  { id: "2", title: "Build responsive homepage", description: "Make the layout work on mobile and desktop.", priority: "high", status: "todo", date: "" },
  { id: "3", title: "Add JavaScript interactions", description: "Connect buttons, forms and data updates.", priority: "high", status: "doing", date: "" },
  { id: "4", title: "Set up project files", description: "Create the HTML, CSS and JavaScript files.", priority: "low", status: "done", date: "" },
  { id: "5", title: "Choose color palette", description: "Define consistent colors, fonts and spacing.", priority: "medium", status: "done", date: "" }
];

let tasks = loadTasks();
const dialog = document.getElementById("task-dialog");
const form = document.getElementById("task-form");
const search = document.getElementById("search");
const priorityFilter = document.getElementById("priority-filter");
const statuses = ["todo", "doing", "done"];
const statusNames = { todo: "To do", doing: "In progress", done: "Done" };

function loadTasks() {
  try {
    const saved = localStorage.getItem("taskflow-tasks");
    if (saved) return JSON.parse(saved);
  } catch (error) {
    console.warn("Could not load saved tasks.", error);
  }
  return sampleTasks.map(task => ({ ...task }));
}

function saveTasks() {
  try {
    localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
  } catch (error) {
    document.getElementById("board-message").textContent = "Browser storage is unavailable. Tasks will last until you close the page.";
  }
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createCard(task) {
  const card = makeElement("article", "task-card");
  card.draggable = true;
  card.addEventListener("dragstart", event => {
    event.dataTransfer.setData("text/plain", task.id);
    event.dataTransfer.effectAllowed = "move";
  });

  const top = makeElement("div", "task-top");
  top.appendChild(makeElement("span", "priority " + task.priority, task.priority));
  const actions = makeElement("div", "card-buttons");

  const edit = makeElement("button", "", "Edit");
  edit.addEventListener("click", () => openForm(task));
  const remove = makeElement("button", "delete", "Delete");
  remove.addEventListener("click", () => {
    if (!confirm("Delete this task?")) return;
    tasks = tasks.filter(item => item.id !== task.id);
    saveTasks();
    render();
  });
  actions.append(edit, remove);
  top.appendChild(actions);
  card.append(top, makeElement("h3", "", task.title), makeElement("p", "", task.description || "No description"));
  if (task.date) card.appendChild(makeElement("time", "task-date", "Due: " + task.date));

  const statusSelect = document.createElement("select");
  statusSelect.setAttribute("aria-label", "Change status of " + task.title);
  for (const status of statuses) {
    const option = document.createElement("option");
    option.value = status;
    option.textContent = statusNames[status];
    statusSelect.appendChild(option);
  }
  statusSelect.value = task.status;
  statusSelect.addEventListener("change", () => moveTask(task.id, statusSelect.value));
  card.appendChild(statusSelect);
  return card;
}

function render() {
  const query = search.value.trim().toLowerCase();
  const priority = priorityFilter.value;
  const visible = tasks.filter(task =>
    (task.title + " " + task.description).toLowerCase().includes(query) &&
    (priority === "all" || task.priority === priority)
  );

  for (const status of statuses) {
    const list = document.getElementById(status + "-list");
    const matching = visible.filter(task => task.status === status);
    list.replaceChildren();
    document.getElementById(status + "-count").textContent = matching.length;
    matching.forEach(task => list.appendChild(createCard(task)));
    if (!matching.length) list.appendChild(makeElement("p", "empty", "No matching tasks"));
  }

  const completed = tasks.filter(task => task.status === "done").length;
  const percent = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  document.getElementById("total").textContent = tasks.length;
  document.getElementById("in-progress").textContent = tasks.filter(task => task.status === "doing").length;
  document.getElementById("completed").textContent = completed;
  document.getElementById("percent").textContent = percent + "%";
  document.getElementById("progress-bar").style.width = percent + "%";
}

function moveTask(id, status) {
  const task = tasks.find(item => item.id === id);
  if (!task || !statuses.includes(status)) return;
  task.status = status;
  saveTasks();
  render();
}

function openForm(task) {
  form.reset();
  document.getElementById("dialog-title").textContent = task ? "Edit task" : "New task";
  document.getElementById("task-id").value = task ? task.id : "";
  if (task) {
    document.getElementById("task-title").value = task.title;
    document.getElementById("task-description").value = task.description;
    document.getElementById("task-priority").value = task.priority;
    document.getElementById("task-status").value = task.status;
    document.getElementById("task-date").value = task.date;
  }
  dialog.showModal();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const title = document.getElementById("task-title").value.trim();
  if (!title) return;
  const id = document.getElementById("task-id").value || Date.now().toString();
  const task = {
    id,
    title,
    description: document.getElementById("task-description").value.trim(),
    priority: document.getElementById("task-priority").value,
    status: document.getElementById("task-status").value,
    date: document.getElementById("task-date").value
  };
  const index = tasks.findIndex(item => item.id === id);
  if (index === -1) tasks.push(task);
  else tasks[index] = task;
  saveTasks();
  render();
  dialog.close();
});

document.querySelectorAll(".column").forEach(column => {
  column.addEventListener("dragover", event => {
    event.preventDefault();
    column.classList.add("drag-over");
  });
  column.addEventListener("dragleave", event => {
    if (!column.contains(event.relatedTarget)) column.classList.remove("drag-over");
  });
  column.addEventListener("drop", event => {
    event.preventDefault();
    column.classList.remove("drag-over");
    moveTask(event.dataTransfer.getData("text/plain"), column.dataset.status);
  });
});

document.getElementById("new-task").addEventListener("click", () => openForm(null));
document.getElementById("close-dialog").addEventListener("click", () => dialog.close());
document.getElementById("cancel").addEventListener("click", () => dialog.close());
search.addEventListener("input", render);
priorityFilter.addEventListener("change", render);
render();
