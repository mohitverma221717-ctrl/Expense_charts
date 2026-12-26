"use strict";

const CATEGORIES = [
  { name: "Food", color: "#ea580c" },
  { name: "Travel", color: "#2563eb" },
  { name: "Study", color: "#7c3aed" },
  { name: "Shopping", color: "#db2777" },
  { name: "Bills", color: "#0d9488" },
  { name: "Other", color: "#4b5563" }
];

const categorySelect = document.getElementById("category-select");
const emptyMessage = document.getElementById("empty-message");
const expenseList = document.getElementById("expense-list");

let expenses = [
  {
    id: 1,
    description: "Bus pass",
    amountPaise: 5000,
    category: "Travel",
    date: "2026-12-20"
  },
  {
    id: 2,
    description: "Canteen lunch",
    amountPaise: 12050,
    category: "Food",
    date: "2026-12-25"
  }
];

function getCategoryColor(categoryName) {
  const match = CATEGORIES.find(function (cat) {
    return cat.name === categoryName;
  });
  return match ? match.color : "#4b5563";
}

function formatPaise(paise) {
  const rupees = Math.floor(paise / 100);
  const remainder = String(paise % 100).padStart(2, "0");
  return "₹" + rupees + "." + remainder;
}

function sortExpenses(items) {
  return items.slice().sort(function (a, b) {
    if (a.date !== b.date) {
      return a.date < b.date ? 1 : -1;
    }
    return b.id - a.id;
  });
}

function populateCategories() {
  categorySelect.textContent = "";
  CATEGORIES.forEach(function (cat) {
    const option = document.createElement("option");
    option.value = cat.name;
    option.textContent = cat.name;
    categorySelect.appendChild(option);
  });
}

function render() {
  const sorted = sortExpenses(expenses);
  expenseList.textContent = "";

  if (sorted.length === 0) {
    emptyMessage.hidden = false;
    return;
  }

  emptyMessage.hidden = true;

  sorted.forEach(function (item) {
    const li = document.createElement("li");
    li.className = "expense-item";

    const info = document.createElement("div");
    info.className = "expense-info";

    const desc = document.createElement("p");
    desc.className = "expense-desc";
    desc.textContent = item.description;

    const meta = document.createElement("p");
    meta.className = "expense-meta";

    const badge = document.createElement("span");
    badge.className = "category-badge";
    badge.style.backgroundColor = getCategoryColor(item.category);
    badge.textContent = item.category;

    const dateSpan = document.createElement("span");
    dateSpan.textContent = item.date;

    meta.appendChild(badge);
    meta.appendChild(dateSpan);

    info.appendChild(desc);
    info.appendChild(meta);

    const actions = document.createElement("div");
    actions.className = "expense-actions";

    const amount = document.createElement("span");
    amount.className = "expense-amount";
    amount.textContent = formatPaise(item.amountPaise);

    actions.appendChild(amount);

    li.appendChild(info);
    li.appendChild(actions);
    expenseList.appendChild(li);
  });
}

populateCategories();
render();
