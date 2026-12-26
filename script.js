"use strict";

const CATEGORIES = [
  { name: "Food", color: "#ea580c" },
  { name: "Travel", color: "#2563eb" },
  { name: "Study", color: "#7c3aed" },
  { name: "Shopping", color: "#db2777" },
  { name: "Bills", color: "#0d9488" },
  { name: "Other", color: "#4b5563" }
];

const form = document.getElementById("expense-form");
const descInput = document.getElementById("desc-input");
const amountInput = document.getElementById("amount-input");
const categorySelect = document.getElementById("category-select");
const dateInput = document.getElementById("date-input");
const formError = document.getElementById("form-error");
const summaryTotal = document.getElementById("summary-total");
const summaryCount = document.getElementById("summary-count");
const summaryTop = document.getElementById("summary-top");
const emptyMessage = document.getElementById("empty-message");
const expenseList = document.getElementById("expense-list");

const MAX_DESC_LENGTH = 50;
const MAX_AMOUNT_PAISE = 100000000;

let expenses = [];
let nextId = 1;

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

function isValidCategory(categoryName) {
  return CATEGORIES.some(function (cat) {
    return cat.name === categoryName;
  });
}

function parseAmountToPaise(amountText) {
  if (typeof amountText !== "string") {
    return null;
  }
  const trimmed = amountText.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }

  const parts = trimmed.split(".");
  const rupees = Number(parts[0]);
  const paisePart = parts[1] ? parts[1].padEnd(2, "0") : "00";
  const paise = rupees * 100 + Number(paisePart);

  if (!Number.isSafeInteger(paise) || paise <= 0 || paise > MAX_AMOUNT_PAISE) {
    return null;
  }

  return paise;
}

function isValidDate(dateText) {
  if (typeof dateText !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
    return false;
  }

  const parts = dateText.split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const checkDate = new Date(Date.UTC(year, month - 1, day));
  return (
    checkDate.getUTCFullYear() === year &&
    checkDate.getUTCMonth() === month - 1 &&
    checkDate.getUTCDate() === day
  );
}

function getTodayString() {
  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function showFormError(message) {
  if (message) {
    formError.textContent = message;
    formError.hidden = false;
  } else {
    formError.textContent = "";
    formError.hidden = true;
  }
}

function addExpense(desc, amountText, category, date) {
  const cleanDesc = typeof desc === "string" ? desc.trim() : "";
  if (cleanDesc.length < 1 || cleanDesc.length > MAX_DESC_LENGTH) {
    return "Description must be between 1 and 50 characters.";
  }

  const amountPaise = parseAmountToPaise(String(amountText));
  if (amountPaise === null) {
    return "Amount must be a number above 0, up to 1,000,000, with at most 2 decimals.";
  }

  if (!isValidCategory(category)) {
    return "Please choose a valid category.";
  }

  if (!isValidDate(date)) {
    return "Please enter a valid calendar date.";
  }

  expenses.push({
    id: nextId,
    description: cleanDesc,
    amountPaise: amountPaise,
    category: category,
    date: date
  });
  nextId += 1;

  render();
  return "";
}

function handleFormSubmit(event) {
  event.preventDefault();
  const error = addExpense(
    descInput.value,
    amountInput.value,
    categorySelect.value,
    dateInput.value
  );

  if (error) {
    showFormError(error);
    return;
  }

  showFormError("");
  descInput.value = "";
  amountInput.value = "";
  dateInput.value = getTodayString();
  descInput.focus();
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

function computeSummary(items) {
  let totalPaise = 0;
  const totalsByCategory = {};

  CATEGORIES.forEach(function (cat) {
    totalsByCategory[cat.name] = 0;
  });

  items.forEach(function (item) {
    totalPaise += item.amountPaise;
    totalsByCategory[item.category] =
      (totalsByCategory[item.category] || 0) + item.amountPaise;
  });

  let topCategory = "-";
  let highestPaise = 0;

  CATEGORIES.forEach(function (cat) {
    const value = totalsByCategory[cat.name];
    if (value > highestPaise) {
      highestPaise = value;
      topCategory = cat.name;
    }
  });

  return {
    totalPaise: totalPaise,
    count: items.length,
    topCategory: topCategory,
    totalsByCategory: totalsByCategory
  };
}

function renderSummary(items) {
  const summary = computeSummary(items);
  summaryTotal.textContent = formatPaise(summary.totalPaise);
  summaryCount.textContent = String(summary.count);
  summaryTop.textContent = summary.topCategory;
}

function deleteExpense(id) {
  const item = expenses.find(function (entry) {
    return entry.id === id;
  });
  if (!item) {
    return false;
  }

  const confirmed = confirm(
    'Delete "' + item.description + '" (' + formatPaise(item.amountPaise) + ")?"
  );
  if (!confirmed) {
    return false;
  }

  expenses = expenses.filter(function (entry) {
    return entry.id !== id;
  });
  render();
  return true;
}

function render() {
  const sorted = sortExpenses(expenses);
  renderSummary(sorted);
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

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", function () {
      deleteExpense(item.id);
    });

    actions.appendChild(amount);
    actions.appendChild(deleteBtn);

    li.appendChild(info);
    li.appendChild(actions);
    expenseList.appendChild(li);
  });
}

populateCategories();
dateInput.value = getTodayString();
form.addEventListener("submit", handleFormSubmit);
render();
