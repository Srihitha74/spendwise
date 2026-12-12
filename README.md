# Spendwise

A MERN expense tracker: log expenses, filter them by category and date, and see a spending breakdown.

**Problem solved:** people lose track of where their money goes. Spendwise gives a fast way to record spending and see totals per category.

## Features
- Create, edit, delete expenses (title, amount, category, date, note)
- Filter by category and date range
- Summary: total spent and per-category breakdown (MongoDB aggregation)
- Server-side validation with clear error messages shown in the UI
- Automated API tests (Jest + Supertest + in-memory MongoDB)

## Tech stack
MongoDB + Mongoose, Express.js, React 18 (Vite), Node.js. Tests: Jest, Supertest, mongodb-memory-server.

## Architecture
```
spendwise/
  server/src/
    models/Expense.js            schema + validation rules
    controllers/expenseController.js   business logic (async errors forwarded)
    routes/expenses.js           REST routes
    middleware/errorHandler.js   maps Validation/Cast/404/500 errors to JSON
    app.js (Express app)  server.js (DB connect + listen)
  server/tests/                  API tests
  client/src/
    api.js                       fetch wrapper
    App.jsx                      state, filters, data loading
    components/                  ExpenseForm, ExpenseList, Summary
```
Flow: React -> `/api/*` (Vite proxy in dev) -> Express route -> controller -> Mongoose -> MongoDB.

### API
| Method | Path | Description |
|---|---|---|
| GET | /api/expenses?category=&from=&to= | List (newest first) |
| POST | /api/expenses | Create |
| PUT | /api/expenses/:id | Update |
| DELETE | /api/expenses/:id | Delete (204) |
| GET | /api/expenses/summary?category=&from=&to= | Totals by category |

Errors: `400` validation / bad id / bad date, `404` not found, `500` unexpected.

## Setup
Requires Node 18+ and a MongoDB instance (local or Atlas).
```bash
# backend
cd server && npm install && cp .env.example .env   # set MONGO_URI
npm run dev        # http://localhost:5000

# frontend (new terminal)
cd client && npm install
npm run dev        # http://localhost:5173
```
Run tests: `cd server && npm test` (downloads an in-memory MongoDB binary on first run).

## Screenshots
_Add screenshots / a short GIF here (form, list with filters, summary, validation error)._

## Known limitations
- No authentication; all data is shared
- No pagination (fine for small datasets)
- Single currency (USD display)
- No frontend automated tests; UI was tested manually

## AI development experience (Code0)
_Fill this in truthfully from your own work. For each item write: what you asked, how it helped, what you verified yourself, outcome._

1. **Task:** e.g. understanding/generating the Mongoose schema. **Prompt:** … **Helped by:** … **I verified:** … **Outcome:** …
2. **Task:** e.g. debugging a failing test or CORS/proxy issue …
3. **Task:** e.g. refactoring error handling into middleware …
4. (optional) …
