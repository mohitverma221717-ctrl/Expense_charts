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
const monthFilter = document.getElementById("month-filter");
const exportBtn = document.getElementById("export-btn");
const exportMessage = document.getElementById("export-message");
const chartCanvas = document.getElementById("category-chart");
const emptyMessage = document.getElementById("empty-message");
const expenseList = document.getElementById("expense-list");

const MAX_DESC_LENGTH = 50;
const MAX_AMOUNT_PAISE = 100000000;
const STORAGE_KEY = "expense_tracker_items_v1";
const NEXT_ID_KEY = "expense_tracker_next_id_v1";

let expenses = [];
let nextId = 1;
let selectedMonth = "all";

function getCategoryColor(categoryName) {
  const match = CATEGORIES.find(function (cat) {
    return cat.name === categoryName;
  });
  return match ? match.color : "#4b5563";
}

function formatPaisePlain(paise) {
  const rupees = Math.floor(paise / 100);
  const remainder = String(paise % 100).padStart(2, "0");
  return rupees + "." + remainder;
}

function formatPaise(paise) {
  return "₹" + formatPaisePlain(paise);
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

function validateSavedExpense(raw, seenIds) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }

  if (
    typeof raw.id !== "number" ||
    !Number.isSafeInteger(raw.id) ||
    raw.id <= 0 ||
    seenIds.has(raw.id)
  ) {
    return null;
  }

  if (typeof raw.description !== "string") {
    return null;
  }
  const cleanDesc = raw.description.trim();
  if (cleanDesc.length < 1 || cleanDesc.length > MAX_DESC_LENGTH) {
    return null;
  }

  if (
    typeof raw.amountPaise !== "number" ||
    !Number.isSafeInteger(raw.amountPaise) ||
    raw.amountPaise <= 0 ||
    raw.amountPaise > MAX_AMOUNT_PAISE
  ) {
    return null;
  }

  if (!isValidCategory(raw.category)) {
    return null;
  }

  if (!isValidDate(raw.date)) {
    return null;
  }

  return {
    id: raw.id,
    description: cleanDesc,
    amountPaise: raw.amountPaise,
    category: raw.category,
    date: raw.date
  };
}

function saveExpenses() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    localStorage.setItem(NEXT_ID_KEY, String(nextId));
  } catch (err) {
    // Ignore storage quota or access errors so the app keeps working.
  }
}

function loadExpenses() {
  let loaded = [];
  let maxId = 0;

  try {
    const rawText = localStorage.getItem(STORAGE_KEY);
    if (rawText) {
      const parsed = JSON.parse(rawText);
      if (Array.isArray(parsed)) {
        const seenIds = new Set();
        parsed.forEach(function (entry) {
          const valid = validateSavedExpense(entry, seenIds);
          if (valid) {
            seenIds.add(valid.id);
            loaded.push(valid);
            if (valid.id > maxId) {
              maxId = valid.id;
            }
          }
        });
      }
    }
  } catch (err) {
    loaded = [];
    maxId = 0;
  }

  let storedNextId = 1;
  try {
    const rawNextId = Number(localStorage.getItem(NEXT_ID_KEY));
    if (Number.isSafeInteger(rawNextId) && rawNextId > 0) {
      storedNextId = rawNextId;
    }
  } catch (err) {
    storedNextId = 1;
  }

  expenses = loaded;
  nextId = Math.max(storedNextId, maxId + 1, 1);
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

  saveExpenses();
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
  showExportMessage("");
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
  saveExpenses();
  render();
  return true;
}

function calculateBarLayout(totalsByCategory, canvasWidth, canvasHeight) {
  const paddingTop = 36;
  const paddingRight = 24;
  const paddingBottom = 42;
  const paddingLeft = 24;
  const plotWidth = canvasWidth - paddingLeft - paddingRight;
  const plotHeight = canvasHeight - paddingTop - paddingBottom;
  const slotWidth = plotWidth / CATEGORIES.length;
  const barWidth = Math.min(64, Math.floor(slotWidth * 0.62));

  let maxPaise = 0;
  CATEGORIES.forEach(function (cat) {
    const value = totalsByCategory[cat.name] || 0;
    if (value > maxPaise) {
      maxPaise = value;
    }
  });

  const bars = CATEGORIES.map(function (cat, index) {
    const totalPaise = totalsByCategory[cat.name] || 0;
    const height = maxPaise > 0 ? (totalPaise / maxPaise) * plotHeight : 0;
    const x = Math.round(paddingLeft + index * slotWidth + (slotWidth - barWidth) / 2);
    const y = paddingTop + (plotHeight - height);

    return {
      category: cat.name,
      color: cat.color,
      totalPaise: totalPaise,
      x: x,
      y: y,
      width: barWidth,
      height: height
    };
  });

  return {
    plotTop: paddingTop,
    plotBottom: paddingTop + plotHeight,
    plotLeft: paddingLeft,
    plotRight: canvasWidth - paddingRight,
    plotHeight: plotHeight,
    maxPaise: maxPaise,
    bars: bars
  };
}

function drawChart(items) {
  const ctx = chartCanvas.getContext("2d");
  if (!ctx) {
    return;
  }

  const width = chartCanvas.width;
  const height = chartCanvas.height;
  ctx.clearRect(0, 0, width, height);

  const summary = computeSummary(items);
  const layout = calculateBarLayout(summary.totalsByCategory, width, height);

  if (items.length === 0 || layout.maxPaise === 0) {
    ctx.fillStyle = "#6b7280";
    ctx.font = "16px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("No expenses to chart", width / 2, height / 2);
    return;
  }

  // Draw baseline axis.
  ctx.strokeStyle = "#d1d5db";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(layout.plotLeft, layout.plotBottom);
  ctx.lineTo(layout.plotRight, layout.plotBottom);
  ctx.stroke();

  ctx.textAlign = "center";

  layout.bars.forEach(function (bar) {
    const centerX = bar.x + bar.width / 2;

    if (bar.height > 0) {
      ctx.fillStyle = bar.color;
      ctx.fillRect(bar.x, bar.y, bar.width, bar.height);
    }

    ctx.fillStyle = "#111827";
    ctx.font = "600 12px system-ui, -apple-system, sans-serif";
    ctx.textBaseline = "bottom";
    ctx.fillText(formatPaise(bar.totalPaise), centerX, bar.y - 6);

    ctx.fillStyle = "#374151";
    ctx.font = "12px system-ui, -apple-system, sans-serif";
    ctx.textBaseline = "top";
    ctx.fillText(bar.category, centerX, layout.plotBottom + 10);
  });
}

function getAvailableMonths(items) {
  const monthSet = new Set();
  items.forEach(function (item) {
    monthSet.add(item.date.slice(0, 7));
  });
  return Array.from(monthSet).sort(function (a, b) {
    return a < b ? 1 : -1;
  });
}

function updateMonthFilterOptions() {
  const months = getAvailableMonths(expenses);
  if (selectedMonth !== "all" && months.indexOf(selectedMonth) === -1) {
    selectedMonth = "all";
  }

  monthFilter.textContent = "";

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All months";
  monthFilter.appendChild(allOption);

  months.forEach(function (month) {
    const option = document.createElement("option");
    option.value = month;
    option.textContent = month;
    monthFilter.appendChild(option);
  });

  monthFilter.value = selectedMonth;
}

function getVisibleExpenses() {
  const sorted = sortExpenses(expenses);
  if (selectedMonth === "all") {
    return sorted;
  }
  return sorted.filter(function (item) {
    return item.date.slice(0, 7) === selectedMonth;
  });
}

function showExportMessage(message) {
  if (message) {
    exportMessage.textContent = message;
    exportMessage.hidden = false;
  } else {
    exportMessage.textContent = "";
    exportMessage.hidden = true;
  }
}

function escapeCsvCell(value) {
  let text = String(value);
  if (/^[=+\-@]/.test(text)) {
    text = "'" + text;
  }
  if (/[",\r\n]/.test(text)) {
    return '"' + text.replace(/"/g, '""') + '"';
  }
  return text;
}

function buildCsv(items) {
  const rows = [["Date", "Description", "Category", "Amount"]];
  items.forEach(function (item) {
    rows.push([
      item.date,
      item.description,
      item.category,
      formatPaisePlain(item.amountPaise)
    ]);
  });

  return rows
    .map(function (row) {
      return row.map(escapeCsvCell).join(",");
    })
    .join("\r\n");
}

function exportCsv() {
  const visible = getVisibleExpenses();
  if (visible.length === 0) {
    showExportMessage("Nothing to export.");
    return;
  }

  showExportMessage("");
  const csv = buildCsv(visible);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "expenses.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function handleMonthChange() {
  selectedMonth = monthFilter.value;
  showExportMessage("");
  render();
}

function render() {
  updateMonthFilterOptions();
  const visible = getVisibleExpenses();
  renderSummary(visible);
  drawChart(visible);
  expenseList.textContent = "";

  if (visible.length === 0) {
    emptyMessage.hidden = false;
    return;
  }

  emptyMessage.hidden = true;

  visible.forEach(function (item) {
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
loadExpenses();
dateInput.value = getTodayString();
form.addEventListener("submit", handleFormSubmit);
monthFilter.addEventListener("change", handleMonthChange);
exportBtn.addEventListener("click", exportCsv);
render();
