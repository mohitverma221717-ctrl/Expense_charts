# Prompt Log (`prompt_log.md`)

## Part A — Prompt 1: Write the spec
Prompt: Write `spec.md` for an Expense Tracker web app with a bar chart, month filter, and CSV export using plain HTML, CSS, and JavaScript only. Include rules R1–R10 plus 1 own rule (R11) and 14 test cases (T1–T14), and solve the 6 core technical problems. No code yet.
AI result: worked
What I changed myself: Verified all rules R1–R11 match the PDF and added R11, T13, and T14.

## Part A — Prompt 2: Write the plan
Prompt: Read `spec.md`. Create `plan.md` splitting the app into 10 small, browser-testable steps. No code yet.
AI result: worked
What I changed myself: Kept all 10 steps aligned with the PDF step table and committed `spec.md` and `plan.md` together.

## Step 1: HTML structure
Prompt: Do Step 1 of `plan.md` only. Change only `index.html` (and create empty `style.css` and `script.js`). Add title, add form, error line, 3 summary boxes, month dropdown, Export CSV button, export message line, canvas, empty message, and expense list. No CSS or JavaScript yet.
AI result: worked
What I changed myself: Used `<input type="text" inputmode="decimal">` for amount and `novalidate` on the form so invalid inputs like `1e3`, `abc`, and `1,000` reach JS validation.

## Step 2: CSS layout
Prompt: Do Step 2 of `plan.md` only. Change only `style.css`. Centered 760px column, white cards, readable text, 3 summary boxes in a row that stack on narrow screens, clear styles for buttons/inputs, and `[hidden] { display: none !important; }`.
AI result: worked
What I changed myself: Checked responsive breakpoint at `600px` and `overflow-wrap: anywhere` for long descriptions.

## Step 3: Categories and drawing the list
Prompt: Do Step 3 of `plan.md` only. Change only `script.js`. Create `CATEGORIES` array (6 names with colors), populate category dropdown, write `render()` drawing newest date first using `textContent` (tested with 2 fake expenses).
AI result: worked
What I changed myself: Used `sortExpenses()` with a copy (`items.slice()`) and `b.id - a.id` tie-breaker.

## Step 4: Add expense with validation
Prompt: Do Step 4 of `plan.md` only. Change only `script.js`. Write `addExpense(desc, amountText, category, date)` following rules R1–R5, storing whole paise integers, connect the form, show validation errors, and default date field to today.
AI result: worked
What I changed myself: Parsed amounts with string splitting instead of `Number(text) * 100` to avoid floating-point errors (e.g. `1.15 * 100`), and used local date for `getTodayString()`.

## Step 5: Total, count and top category
Prompt: Do Step 5 of `plan.md` only. Change only `script.js`. Show total spent (2 decimals), count, and top category (or `-`), updating after every change.
AI result: worked
What I changed myself: Kept calculation inside `computeSummary()` so the bar chart can reuse `totalsByCategory`.

## Step 6: Delete with confirmation
Prompt: Do Step 6 of `plan.md` only. Change only `script.js`. Add a Delete button to each row; ask confirmation first; Cancel keeps the expense.
AI result: worked
What I changed myself: Included description and formatted amount in the confirmation prompt.

## Step 7: Save and load
Prompt: Do Step 7 of `plan.md` only. Change only `script.js`. Save to `localStorage` after every change and load at start; skip damaged/invalid entries without crashing; never repeat IDs even after reload.
AI result: worked
What I changed myself: Stored `nextId` in a separate key (`expense_tracker_next_id_v1`) so manual array corruption tests still work on `expense_tracker_items_v1` while deleted IDs are never reused.

## Step 8: Bar chart on the canvas
Prompt: Do Step 8 of `plan.md` only. Change only `script.js`. Draw one bar per category proportional to its total, amount above, category name below, empty message when no data, separating bar-size math from drawing code.
AI result: worked
What I changed myself: Separated `calculateBarLayout()` so bar heights can be verified numerically without looking at the canvas.

## Step 9: Month filter
Prompt: Do Step 9 of `plan.md` only. Change only `script.js`. Populate month dropdown with `All months` and unique months newest first; list, summary, and chart follow it; reset to `All months` if selected month becomes empty; never delete data.
AI result: worked
What I changed myself: Ensured `updateMonthFilterOptions()` runs before `getVisibleExpenses()` inside `render()`.

## Step 10: CSV export
Prompt: Do Step 10 of `plan.md` only. Change only `script.js`. Export shown expenses as `expenses.csv` (`Date,Description,Category,Amount`), handling commas, quotes, line breaks, and leading `=`, `+`, `-`, `@`. Show `Nothing to export.` on empty list.
AI result: worked
What I changed myself: Used plain numeric rupees (`formatPaisePlain`) in the CSV Amount column and cleared stale export messages when adding an expense or changing the month.

## Part C — Review: Edge cases & security check
Prompt: Review `script.js` without rewriting it for edge cases (huge amounts, empty storage, far-future dates, deleting while filtered, long descriptions) and security (`innerHTML`, unvalidated `localStorage`, CSV injection).
AI result: worked
What I changed myself: Confirmed no `innerHTML`/`outerHTML`/`eval`, strict validation of every loaded item, safe CSV quoting and formula prefixing, and ran 16 automated checks covering T1–T14, chart proportions, and edge cases.

## Part C — README & final docs
Prompt: Write `README.md` matching only the real files in this folder and rules from `spec.md`. Record actual test results in `spec.md`, update `prompt_log.md` and `AI_USE.md`.
AI result: worked
What I changed myself: Recorded real automated test output in `spec.md` and kept `AI_USE.md` honest about AI involvement and my need to review every line.
