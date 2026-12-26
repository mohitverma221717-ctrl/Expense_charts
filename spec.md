# Expense Tracker with Charts — Specification (`spec.md`)

## 1. What It Does
A browser-based web app that helps a student track daily spending in Indian Rupees (₹). Built with plain HTML, CSS, and JavaScript only (no external libraries, no chart frameworks). The bar chart is drawn directly on an HTML `<canvas>` element. All data is saved locally in the browser using `localStorage`.

Features:
- Add an expense with description, amount (in rupees), category, and date.
- View expenses in a list, newest date first (newest entry first for the same date), with a Delete button on each row.
- View summary totals: total spent, number of expenses, and top category (`-` when empty).
- View a bar chart by category drawn on a `<canvas>`, showing each category name and formatted amount.
- Filter by month (`All months` or any month that has expenses). The list, summary totals, bar chart, and CSV export all follow the active filter.
- Export the currently shown expenses to `expenses.csv`.
- Persist data across page refreshes via `localStorage`.

## 2. Inputs
- **Description**: text string entered by the user.
- **Amount**: decimal text string representing rupees (e.g. `12.5`, `1000000`). Entered in a text input (`inputmode="decimal"`) so invalid formats like `1e3`, `abc`, and `1,000` are caught and reported explicitly instead of silently cleared by the browser.
- **Category**: selected from a fixed dropdown (`Food`, `Travel`, `Study`, `Shopping`, `Bills`, `Other`).
- **Date**: calendar date in `YYYY-MM-DD` format (defaults to today when the page opens).
- **Month filter**: `All months` (`all`) or a `YYYY-MM` option generated from existing expenses (newest first).
- **Actions**: Add button, Delete button per row (with confirmation dialog), Export CSV button.

## 3. Outputs
- **Validation error line**: displays a clear message when an input is invalid (hidden when there is no error).
- **Summary boxes**:
  - Total spent formatted to 2 decimals with rupee symbol (e.g. `₹0.30`).
  - Number of expenses (integer count).
  - Top category (category name with the highest total paise, or `-` when there are no shown expenses; ties pick the category appearing first in `CATEGORIES`).
- **Bar chart (`<canvas>`)**: one bar per category, height proportional to that category's total paise (tallest bar fills the chart height), amount above each bar, category name below each bar. When there are no shown expenses, displays a message (`No expenses to chart`) on the canvas.
- **Expense list**: one row per shown expense with date, description, category badge/label, formatted amount, and a Delete button. Shows `No expenses yet` when empty.
- **CSV download (`expenses.csv`)**: header row `Date,Description,Category,Amount` followed by the currently shown expenses, or shows `Nothing to export.` with no download when the shown list is empty.
- **Saved browser state**: JSON array stored in `localStorage` under a dedicated key (`expense_tracker_items_v1`).

## 4. Solutions to Core Technical Problems
1. **Floating-point money inaccuracy (`0.1 + 0.2 === 0.30000000000000004`)**:
   All amounts are parsed strictly as strings into whole integer paise (`rupees * 100 + paise`) before storing or summing. Formatting divides by 100 only at display time.
2. **HTML/XSS injection (`<b>hi</b>`)**:
   All user-supplied text (such as descriptions) is inserted via `textContent`, never `innerHTML`.
3. **Damaged or manually edited `localStorage` data**:
   On load, `JSON.parse` is wrapped in `try/catch`. Non-array data is treated as empty. Every item is checked against rules R1–R5 plus valid positive integer `id`; invalid items are skipped without crashing, and `nextId` is set above the highest valid existing `id`.
4. **Invalid dates and tricky amount inputs (`2026-02-30`, `1e3`, `12.345`, `-5`, `1,000`)**:
   - Amounts are matched against the strict regex `/^\d+(\.\d{1,2})?$/` (after trimming), converted to integer paise, and checked to satisfy `1 <= paise <= 100000000`.
   - Dates are matched against `/^\d{4}-\d{2}-\d{2}$/` and verified by constructing a UTC `Date` and checking that year, month, and day match back identically (rejects `2026-02-30`, `2026-13-01`, etc.).
5. **CSV formula injection (`=HYPERLINK(...)`)**:
   Every text field in CSV export that begins with `=`, `+`, `-`, or `@` is prefixed with a single quote (`'`) so spreadsheet apps treat it as plain text. Fields containing commas, double quotes, `\r`, or `\n` are wrapped in double quotes with internal quotes doubled (`""`).
6. **Testing bar chart sizes without looking at the canvas**:
   Bar layout math is placed in a pure function (`calculateBarLayout`) separate from canvas drawing (`drawChart`). It returns an array of objects containing `category`, `totalPaise`, `x`, `y`, `width`, and `height`, which can be inspected and asserted directly in the browser console or tests.

## 5. Rules
| # | Rule |
| --- | --- |
| R1 | Description: required, 1 to 50 characters after removing spaces at the start and end |
| R2 | Amount: a number above 0 with at most 2 decimals, up to 1,000,000. Everything else is rejected |
| R3 | Date: a real calendar date (`YYYY-MM-DD`). `2026-02-30` is rejected |
| R4 | Categories: `Food`, `Travel`, `Study`, `Shopping`, `Bills`, `Other` |
| R5 | Money is stored as whole paise (integers), so totals are exact |
| R6 | List is sorted newest date first. Same date: the newest entry first (higher `id` first) |
| R7 | The month filter only hides expenses. It never deletes them |
| R8 | User text is always shown as text, never as HTML |
| R9 | Damaged or invalid saved data is skipped without crashing the app |
| R10 | CSV: handles commas, quotes and line breaks, and is safe against formulas starting with `=`, `+`, `-`, or `@` |
| R11 | *(My rule)* Exporting when no expenses are currently shown displays `Nothing to export.` and does not download any file |

## 6. Test Cases
*(T1–T12 cover the required cases; T13–T14 are additional test cases.)*

| # | Scenario | Input / Action | Expected Result | Actual Result |
| --- | --- | --- | --- | --- |
| T1 | Add valid expense | Description: `Lunch`, Amount: `120.50`, Category: `Food`, Date: `2026-12-26` | Appears in list; count is `1`; total is `₹120.50`; top category is `Food`. | PASS — List=1, Count=1, Total=`₹120.50`, Top=`Food`. |
| T2 | Description boundaries | `""`, `"   "`, 50 `"a"`s, 51 `"a"`s | Empty and spaces-only are rejected with error. 50 chars accepted. 51 chars rejected with error. | PASS — Empty, spaces-only, and 51 chars rejected; 50 chars accepted. |
| T3 | Amount validation | Rejected: `abc`, `0`, `-5`, `12.345`, `1e3`, `1,000`, `1000000.01`. Accepted: `12.5`, `1000000` | Every invalid amount shows an error and is not added. `12.5` stores `1250` paise (`₹12.50`). `1000000` stores `100000000` paise (`₹1000000.00`). | PASS — All invalid amounts rejected; `12.5` and `1000000` accepted (total `₹1000012.50`). |
| T4 | Floating-point precision | Add `0.10` and `0.20` | Total displays exactly `₹0.30` (not `₹0.30000000000000004`). | PASS — Total=`₹0.30` (stored as `10` + `20` = `30` paise; `1.15` → `115`). |
| T5 | Invalid calendar date | Date: `2026-02-30` | Rejected with error message; expense is not added. | PASS — `2026-02-30`, `2026-13-01`, `2026-02-29` rejected; `2024-02-29` accepted. |
| T6 | Month filter updates all views | Add expenses in `2026-11` and `2026-12`; switch filter to `2026-11`, then `All months` | Filtering changes list, total, count, top category, and chart without deleting `2026-12` expenses. Switching back shows all expenses again. | PASS — `2026-11` shows `₹50.00`/`Food`; `All months` shows `₹350.00`/`Study`. |
| T7 | Delete confirmation | Click Delete → Cancel; click Delete → OK | Cancel keeps the expense and totals unchanged. OK removes the expense and updates list, totals, filter, and chart. | PASS — Cancel kept row (count `1`); OK removed row (count `0`, top `-`). |
| T8 | Persistence across refresh | Add expenses, reload page | All valid expenses are still present with exact totals and unique future IDs. | PASS — Data reloaded intact; new item after delete+reload received unique id `3`. |
| T9 | Damaged saved data | Write `{not json` and also an array with 1 valid + 2 invalid entries to `localStorage`; reload | App opens without crashing. Broken JSON yields empty list; mixed array skips invalid entries and keeps the valid one. New expenses can still be added. | PASS — Broken JSON started clean; mixed array kept only the 1 valid item (`₹5.00`). |
| T10 | Safe text rendering | Add description `<b>hi</b>` | List shows literal text `<b>hi</b>`, not bold HTML `hi`. | PASS — Rendered literally via `textContent` (`<b>hi</b>`). |
| T11 | CSV escaping & formula safety | Descriptions: `Tea, snacks`, `He said "hi"`, `=HYPERLINK("https://example.com")` (and newline/other prefixes) | Exported CSV quotes comma/quote/newline cells properly (`"Tea, snacks"`, `"He said ""hi"""`), and prefixes `=HYPERLINK(...)` with `'` (`'=HYPERLINK(...)`). | PASS — Comma/quote/newline quoted; leading `=`, `+`, `-`, `@` prefixed with `'`. |
| T12 | Export empty list | With no shown expenses, click Export CSV | Displays `Nothing to export.` and does not trigger a download. | PASS — Showed `Nothing to export.` with no file download. |
| T13 | *(My test)* Same-date ordering | Add `Morning bus` then `Evening bus` both dated `2026-12-26` | `Evening bus` appears above `Morning bus` in the list (higher `id` first). | PASS — `Evening bus` (id `2`) rendered above `Morning bus` (id `1`). |
| T14 | *(My test)* Deleting last expense in filtered month | Have 1 expense in `2026-11` and 1 in `2026-12`; filter to `2026-11`; delete it (OK) | Month filter automatically resets to `All months`, and the `2026-12` expense is shown again. | PASS — Filter reset to `all`; `Dec book` (`₹250.00`) shown again. |

*Note: All 14 test cases above, plus chart layout math (`plotHeight=222`, `Food=222`, `Travel=111`, `Study=55.5`) and edge cases (empty storage startup, far-future date `2099-01-15`), were verified with an automated Node.js DOM/canvas test harness against `index.html`, `style.css`, and `script.js` (16/16 passed).*
