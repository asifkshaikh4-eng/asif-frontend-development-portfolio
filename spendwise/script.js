function dateDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

const sampleTransactions = [
  { id: "1", type: "income", description: "Monthly salary", amount: 35000, category: "Salary", date: dateDaysAgo(6) },
  { id: "2", type: "expense", description: "Apartment rent", amount: 12000, category: "Housing", date: dateDaysAgo(5) },
  { id: "3", type: "expense", description: "Groceries", amount: 1250, category: "Food", date: dateDaysAgo(4) },
  { id: "4", type: "expense", description: "Fuel", amount: 900, category: "Transport", date: dateDaysAgo(3) },
  { id: "5", type: "income", description: "Freelance project", amount: 8000, category: "Freelance", date: dateDaysAgo(2) },
  { id: "6", type: "expense", description: "Internet bill", amount: 850, category: "Bills", date: dateDaysAgo(1) },
  { id: "7", type: "expense", description: "Weekend shopping", amount: 1900, category: "Shopping", date: dateDaysAgo(0) }
];

const expenseCategories = ["Food", "Housing", "Transport", "Bills", "Shopping", "Health", "Other"];
const incomeCategories = ["Salary", "Freelance", "Gift", "Other"];
const colors = ["#277e5c", "#efb75d", "#759ed1", "#c38cd2", "#e38e81", "#60adab", "#a5a9bc"];
const form = document.getElementById("transaction-form");
const categorySelect = document.getElementById("category");
const dateInput = document.getElementById("date");
const period = document.getElementById("period");
const search = document.getElementById("search");
const typeFilter = document.getElementById("type-filter");
let transactions = loadTransactions();

function loadTransactions() {
  try {
    const saved = localStorage.getItem("spendwise-transactions");
    if (saved) return JSON.parse(saved);
  } catch (error) {
    console.warn("Could not load transactions.", error);
  }
  return sampleTransactions.map(item => ({ ...item }));
}

function saveTransactions() {
  try {
    localStorage.setItem("spendwise-transactions", JSON.stringify(transactions));
    return true;
  } catch (error) {
    document.getElementById("form-message").textContent = "Browser storage unavailable; changes are kept only for this session.";
    return false;
  }
}

function formatMoney(amount) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(amount);
}

function getType() {
  return document.querySelector('input[name="type"]:checked').value;
}

function updateCategories() {
  categorySelect.replaceChildren();
  const categories = getType() === "expense" ? expenseCategories : incomeCategories;
  for (const category of categories) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
  }
}

function getPeriodTransactions() {
  if (period.value === "all") return transactions;
  const month = dateDaysAgo(0).slice(0, 7);
  return transactions.filter(item => item.date.startsWith(month));
}

function calculateTotals(items) {
  let income = 0;
  let expenses = 0;
  for (const item of items) {
    if (item.type === "income") income += item.amount;
    else expenses += item.amount;
  }
  return { income, expenses };
}

function renderChart(items, total) {
  const categories = {};
  for (const item of items) {
    if (item.type === "expense") {
      categories[item.category] = (categories[item.category] || 0) + item.amount;
    }
  }

  const sorted = Object.entries(categories).sort((a, b) => b[1] - a[1]);
  const list = document.getElementById("categories");
  list.replaceChildren();
  document.getElementById("chart-total").textContent = formatMoney(total);
  let start = 0;
  const slices = [];

  sorted.forEach(([name, amount], index) => {
    const percent = amount / total * 100;
    const color = colors[index % colors.length];
    slices.push(color + " " + start + "% " + (start + percent) + "%");
    start += percent;

    const row = document.createElement("div");
    row.className = "category";
    const label = document.createElement("span");
    const swatch = document.createElement("i");
    swatch.style.background = color;
    label.append(swatch, document.createTextNode(name));
    const value = document.createElement("b");
    value.textContent = formatMoney(amount);
    const track = document.createElement("div");
    track.className = "category-bar";
    const bar = document.createElement("div");
    bar.style.width = percent + "%";
    bar.style.background = color;
    track.appendChild(bar);
    row.append(label, value, track);
    list.appendChild(row);
  });

  document.getElementById("donut").style.background = slices.length ? "conic-gradient(" + slices.join(",") + ")" : "#e1e9e4";
  document.getElementById("insight").textContent = sorted.length
    ? sorted[0][0] + " is your largest expense category (" + Math.round(sorted[0][1] / total * 100) + "% of spending)."
    : "Add an expense to see your largest spending category.";
}

function getVisibleTransactions() {
  const query = search.value.trim().toLowerCase();
  return getPeriodTransactions().filter(item => {
    const matchesSearch = (item.description + " " + item.category).toLowerCase().includes(query);
    return matchesSearch && (typeFilter.value === "all" || item.type === typeFilter.value);
  }).sort((a, b) => b.date.localeCompare(a.date));
}

function renderTable() {
  const body = document.getElementById("transactions");
  body.replaceChildren();
  const visible = getVisibleTransactions();

  for (const item of visible) {
    const row = body.insertRow();
    row.insertCell().textContent = item.description;
    row.insertCell().textContent = item.category;
    row.insertCell().textContent = item.date;

    const amount = row.insertCell();
    amount.textContent = (item.type === "income" ? "+" : "−") + formatMoney(item.amount);
    amount.className = item.type === "income" ? "positive" : "negative";

    const actions = row.insertCell();
    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.className = "table-action";
    edit.addEventListener("click", () => editTransaction(item));

    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.className = "table-action delete";
    remove.addEventListener("click", () => {
      if (!confirm("Delete this transaction?")) return;
      transactions = transactions.filter(transaction => transaction.id !== item.id);
      saveTransactions();
      if (document.getElementById("transaction-id").value === item.id) resetForm();
      render();
    });
    actions.append(edit, remove);
  }

  if (!visible.length) {
    const cell = body.insertRow().insertCell();
    cell.colSpan = 5;
    cell.textContent = "No matching transactions.";
  }
}

function render() {
  const items = getPeriodTransactions();
  const totals = calculateTotals(items);
  document.getElementById("income").textContent = formatMoney(totals.income);
  document.getElementById("expenses").textContent = formatMoney(totals.expenses);
  document.getElementById("balance").textContent = formatMoney(totals.income - totals.expenses);
  renderChart(items, totals.expenses);
  renderTable();
}

function resetForm() {
  form.reset();
  document.getElementById("transaction-id").value = "";
  dateInput.value = dateDaysAgo(0);
  updateCategories();
  document.getElementById("form-heading").textContent = "Add a transaction";
  document.getElementById("save").textContent = "Add transaction";
  document.getElementById("cancel").hidden = true;
}

function editTransaction(item) {
  document.getElementById("transaction-id").value = item.id;
  document.querySelector('input[name="type"][value="' + item.type + '"]').checked = true;
  updateCategories();
  document.getElementById("description").value = item.description;
  document.getElementById("amount").value = item.amount;
  categorySelect.value = item.category;
  dateInput.value = item.date;
  document.getElementById("form-heading").textContent = "Edit transaction";
  document.getElementById("save").textContent = "Save changes";
  document.getElementById("cancel").hidden = false;
  document.getElementById("description").focus();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const description = document.getElementById("description").value.trim();
  const amount = Number(document.getElementById("amount").value);
  if (!description || !Number.isFinite(amount) || amount <= 0) return;

  const id = document.getElementById("transaction-id").value || Date.now().toString();
  const item = { id, type: getType(), description, amount: Math.round(amount * 100) / 100, category: categorySelect.value, date: dateInput.value };
  const index = transactions.findIndex(transaction => transaction.id === id);
  if (index === -1) transactions.push(item);
  else transactions[index] = item;

  if (saveTransactions()) document.getElementById("form-message").textContent = "Transaction saved.";
  resetForm();
  render();
});

// Quote text values and prevent spreadsheet formulas in exported descriptions.
function csvValue(value) {
  let text = String(value);
  if (/^[=+@-]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

document.getElementById("export").addEventListener("click", () => {
  const rows = [["Description", "Type", "Category", "Date", "Amount"]];
  for (const item of getVisibleTransactions()) rows.push([item.description, item.type, item.category, item.date, item.amount]);
  const csv = rows.map(row => row.map(csvValue).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "spendwise-transactions.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

document.querySelectorAll('input[name="type"]').forEach(input => input.addEventListener("change", updateCategories));
document.getElementById("cancel").addEventListener("click", resetForm);
period.addEventListener("change", render);
search.addEventListener("input", renderTable);
typeFilter.addEventListener("change", renderTable);
resetForm();
render();
