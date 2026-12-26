# Expense Tracker with Charts

A plain HTML, CSS, and JavaScript web app that helps a student track spending in Indian Rupees (₹). It uses no external libraries or chart tools—the bar chart is drawn directly on an HTML `<canvas>` element, and data is stored locally in the browser using `localStorage`.

## What It Does
- Add expenses with a description, amount in rupees, category, and date (defaults to today).
- Display expenses newest date first (newest entry first on the same date) with a Delete button and confirmation prompt on each row.
- Show summary boxes for total spent (formatted to 2 decimal places), number of expenses, and top category (`-` when empty).
- Draw a category bar chart on `<canvas>` with proportional bar heights, formatted amounts above each bar, category names below, and an empty message when there is no data.
- Filter by `All months` or any month that has expenses (`YYYY-MM`, newest first). The list, summary boxes, bar chart, and CSV export all follow the active filter.
- Export the currently shown expenses to `expenses.csv` with columns `Date,Description,Category,Amount`.
- Save expenses and the next ID counter in `localStorage` so data persists across page refreshes.

## How to Run It
Open `index.html` directly in any modern web browser. No build step, server, or package installation is required.

## Files
- `index.html` — Page structure, add form, summary boxes, month filter, Export CSV button, `<canvas>`, empty message, and expense list.
- `style.css` — Responsive layout (centered 760px max width, white cards, summary row that stacks below 600px, form/button styles, and `[hidden]` rule).
- `script.js` — All app logic: categories, validation, integer-paise money handling, sorting, rendering with `textContent`, summary calculation, delete confirmation, `localStorage` persistence, bar layout calculation and canvas drawing, month filter, and safe CSV export.
- `spec.md` — Specification, technical decisions, rules R1–R11, and test cases T1–T14 with recorded results.
- `plan.md` — 10-step implementation plan.
- `prompt_log.md` — Log of prompts, results, and adjustments across each step.
- `AI_USE.md` — Statement of how AI was used.
- `README.md` — This file.

## Rules (from `spec.md`)
- **R1:** Description is required, 1 to 50 characters after trimming leading and trailing spaces.
- **R2:** Amount must be a number above `0`, up to `1,000,000`, with at most 2 decimals. Everything else is rejected.
- **R3:** Date must be a real calendar date (`YYYY-MM-DD`). Dates like `2026-02-30` are rejected.
- **R4:** Categories are `Food`, `Travel`, `Study`, `Shopping`, `Bills`, and `Other`.
- **R5:** Money is stored as whole paise (integers) so totals are exact (e.g. `0.10 + 0.20` shows `₹0.30`).
- **R6:** List is sorted newest date first; for the same date, the newest entry (higher `id`) appears first.
- **R7:** The month filter only hides expenses; it never deletes them. If the selected month becomes empty after deletion, the filter resets to `All months`.
- **R8:** User text is always rendered with `textContent`, never `innerHTML`.
- **R9:** Damaged or invalid saved data in `localStorage` is skipped without crashing the app, and new IDs never repeat after reload.
- **R10:** CSV export handles commas, double quotes, and line breaks, and prefixes values starting with `=`, `+`, `-`, or `@` with `'` so spreadsheets do not execute them as formulas.
- **R11:** Exporting when no expenses are currently shown displays `Nothing to export.` and does not download a file.
