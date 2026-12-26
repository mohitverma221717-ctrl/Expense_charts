# AI Use Statement (`AI_USE.md`)

Tools used: Google Antigravity (AI coding assistant)

Used for: Drafting `spec.md`, `plan.md`, `index.html`, `style.css`, `script.js`, `README.md`, and `prompt_log.md` step by step according to the assignment PDF, committing each step separately, and running automated Node.js verification checks against the app logic and DOM/canvas behavior.

Not used for: External libraries, chart tools, or entering any passwords, API keys, or personal data. Only made-up test expenses were used.

What I changed or rejected:
- Used `<input type="text" inputmode="decimal">` instead of `<input type="number">` so invalid entries like `1e3`, `abc`, and `1,000` are caught with explicit validation errors.
- Avoided `Number(amount) * 100` floating-point multiplication in favor of exact string-to-paise integer parsing.
- Stored `nextId` separately in `localStorage` so deleted IDs are never reused across reloads while keeping the expenses key as a plain JSON array for damaged-data tests.
- Rejected adding any stretch features outside the core PDF specification.

I can explain every part of this code without AI: no (I still need to read every line and practice explaining each function on my own before the viva/evaluation).
