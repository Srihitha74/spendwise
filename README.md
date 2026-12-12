# Spendwise

A MERN expense tracker for recording expenses, filtering them by category and date, and viewing a spending breakdown.

**Purpose:** Spendwise helps people keep track of where their money goes by making it easy to record expenses and review spending totals.

## Features
- Create, edit, and delete expenses with a title, amount, category, date, and optional note
- Filter expenses by category and date range
- View total spending and a per-category breakdown, calculated with a MongoDB aggregation
- Server-side validation with errors displayed in the UI
- Backend API tests using Jest, Supertest, and an in-memory MongoDB server

## Tech stack
MongoDB with Mongoose, Express.js, React 18 with Vite, and Node.js. Backend tests use Jest, Supertest, and `mongodb-memory-server`.

## Architecture
```
spendwise/
  server/src/
    models/Expense.js                  schema and validation rules
    controllers/expenseController.js   API operations and summary aggregation
    routes/expenses.js                 expense REST routes
    middleware/errorHandler.js         JSON error responses
    app.js                             Express configuration and routes
    server.js                          MongoDB connection and HTTP listener
  server/tests/                        backend API tests
  client/src/
    main.jsx                            React entry point
    api.js                              fetch wrapper for the API
    App.jsx                             shared state, filters, and data loading
    components/                         ExpenseForm, ExpenseList, Summary
```

In local development, React components call `/api/*` through `client/src/api.js`. Vite's development proxy in `client/vite.config.js` forwards those requests to Express at `http://localhost:5000`. Express routes requests to controllers, which use Mongoose to read and write MongoDB. The Vite proxy description applies to local development; production deployment is not configured here.

## API
| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Health endpoint |
| GET | `/api/expenses?category=&from=&to=` | List expenses, newest first; optional category and date filters |
| POST | `/api/expenses` | Create an expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense (204 response) |
| GET | `/api/expenses/summary?category=&from=&to=` | Spending totals by category with optional filters |

Errors use `400` for validation errors, invalid IDs, and invalid dates; `404` for missing routes or expenses; and `500` for unexpected server errors.

## Setup
Requires Node.js 20 or later and a MongoDB instance that is running and reachable (local or MongoDB Atlas).

The backend reads these variables from `server/.env` and uses the same values as defaults when they are not set:

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | Port used by the Express API |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/spendwise` | MongoDB connection string |

`server/.env.example` contains these values. Copy it to `server/.env` and change `MONGO_URI` if MongoDB is running at a different address, such as an Atlas connection string. MongoDB must be running and reachable before starting the backend. If you change `PORT`, also update the Vite proxy target in `client/vite.config.js` for local development.

### Bash or Git Bash
Run the backend in one terminal:
```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Run the frontend in a second terminal:
```bash
cd client
npm install
npm run dev
```

### PowerShell
Run the backend in one terminal:
```powershell
Set-Location server
npm install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Run the frontend in a second terminal:
```powershell
Set-Location client
npm install
npm run dev
```

The API is available at `http://localhost:5000` and the Vite development server at `http://localhost:5173`.

## Testing
Run the backend API tests from the `server` directory with `npm test`. The latest run passed all 9 tests in one suite in approximately 7.6 seconds, using the locally installed MongoDB 8.0.9 binary configured for the test process with `MONGOMS_SYSTEM_BINARY` and `MONGOMS_VERSION`. In other environments, `mongodb-memory-server` may need to download its MongoDB binary on first use.

The client currently has no test script. Its `npm run build` command builds the frontend but is not a frontend test suite.

## Screenshots

### Dashboard
![Spendwise Dashboard](screenshots/dashboard.png)

### Add Expense
![Add Expense](screenshots/AddExpense.png)

### Category Filter
![Category Filter](screenshots/Category%20Filter.jpeg)

## Known limitations
- No authentication; records are shared in the configured database
- No pagination
- Amounts are assumed to use a single currency, but the interface displays plain numbers without a currency symbol or code and does not perform currency conversion
- No automated frontend test script

## Code0 development activities

### Activity 1: Architecture analysis
**Task:** Analyze the existing Spendwise MERN architecture.

**How Code0 helped:** Explained the frontend, Express API, Mongoose models, MongoDB integration, and request/data flow.

**Independent review or testing:** Inspected the project README, package manifests, React entry point and components, Express app and routes, controller, model, and API test file. No tests were run for this analysis, and no files were changed during this activity.

**Outcome:** Produced an architecture overview and documented the existing data flow.

### Activity 2: Frontend code review
**Task:** Review React state management, component responsibilities, API integration, form validation, loading, error handling, and duplication.

**How Code0 helped:** Identified date/time-zone handling, stale filter responses, initial-load empty-state behavior, validation consistency, and duplicated category definitions as review topics.

**Independent review or testing:** Inspected `client/src/App.jsx`, `client/src/api.js`, `client/src/components/ExpenseForm.jsx`, `client/src/components/ExpenseList.jsx`, and `client/src/components/Summary.jsx`. This was code inspection; no frontend test suite was run for the review.

**Outcome:** The date, request-race, and loading/empty-state findings were addressed in later activities. Validation and category-list consistency remain review findings, not claimed fixes.

### Activity 3: Date-handling fixes
**Task:** Use the local calendar date for new expenses, create fresh empty form state, and render date-only values consistently across time zones.

**How Code0 helped:** Recommended local date components for the form default and UTC-based formatting for date-only values returned by the API.

**Independent review or testing:** Reviewed the form, date formatter, and Mongoose date field. `npm --prefix client run build` passed. An executed Node formatting probe checked date-only and ISO timestamp inputs in UTC, America/Los_Angeles, and Asia/Kolkata; all displayed the same calendar date. No manual browser date test was performed.

**Outcome:** The form uses a fresh local-date default, and date labels use UTC formatting. The API request format and backend behavior were left unchanged.

### Activity 4: API request race-condition handling
**Task:** Prevent older filter requests from overwriting results returned for newer filters.

**How Code0 helped:** Proposed a request sequence ID, latest-request guards, and effect cleanup to invalidate outdated requests.

**Independent review or testing:** Reviewed the `App.jsx` diff. `npm --prefix client run build` passed. No dedicated automated or manual out-of-order response test was performed.

**Outcome:** Only the latest request can update expenses, summary, errors, or loading state; obsolete requests are invalidated during effect cleanup.

### Activity 5: Initial loading failures and retry handling
**Task:** Distinguish failed initial loads from successful empty results, preserve data during refresh failures, and provide retries.

**How Code0 helped:** Proposed separate loaded and load-error state, retry actions using the existing load function, and retaining the last successful data while refreshing.

**Independent review or testing:** Reviewed the `App.jsx` changes. `npm --prefix client run build` passed. Manual browser checks passed for an initial backend failure, retry after backend restart, and a refresh failure while preserving previously loaded expenses. The backend Jest tests were not run.

**Outcome:** Initial failures show an error and Retry instead of “No expenses yet”; successful empty results still show the empty state, and refresh failures retain the previous data.