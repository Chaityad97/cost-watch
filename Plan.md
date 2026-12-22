# CostWatch — Backend (Express + MongoDB/Mongoose)

**Goal:** Build minimal Express backend in `server/` that:
- Ingests CSV cost entries
- Stores in MongoDB via Mongoose
- Computes **dynamic detection** (spike, over-budget, missing owner) without persisting flags
- Enforces unique service names (case-insensitive)
- Returns dashboard data with detection flags

## Detection Logic
- **Spike**: current month's `amount` > 1.3 × average(previous 3 months' amounts). Only evaluate when all three previous months exist.
- **Over budget**: `amount > monthlyBudget` (from service record).
- **Missing owner**: `team` field is empty/null/whitespace.

## File List (`server/`)
```
server/
├── models/
│   ├── Service.js          # Service schema: name (lowercased for uniqueness), provider, team, monthlyBudget, createdAt
│   └── CostEntry.js        # CostEntry schema: serviceId, month, amount, createdAt
├── routes/
│   ├── serviceRoutes.js    # CRUD services
│   ├── costRoutes.js       # POST /costs, POST /costs/upload, DELETE
│   └── dashboardRoutes.js  # GET /api/dashboard?month=
├── controllers/
│   ├── serviceController.js
│   ├── costController.js
│   └── dashboardController.js
├── config/
│   └── db.js               # Mongoose connection
├── app.js                  # Express app, middleware, route registration
└── .env                    # env vars (PORT, MONGO_URI, etc.)
```

## Steps (≤3 h)
1. **Setup** — `npm init -y`, install `express`, `mongoose`, `dotenv`, `jest`, `supertest`.
2. **Models** — define `Service` and `CostEntry` schemas; add unique index on `(serviceId, month)` for CostEntry; normalize service names to lowercase for case-insensitive uniqueness.
3. **Config** — `config/db.js`: connect to MongoDB (use env var).
4. **Routes** — wire up service, cost, and dashboard routes.
5. **Controllers** — implement service CRUD, cost POST/upload, dashboard aggregation with detection.
6. **App** — `app.js` imports config, registers routes, sets middleware.
7. **CSV upload** — parse incoming CSV row → validate columns → insert CostEntry.
8. **Detection** — compute spike/flags inside controller responses (no stored flags).
9. **Tests** — Jest tests for models, routes, detection logic.
10. **Verify** — `node server.js`, `curl` endpoints, run `jest`.

## Risks
- CSV quoting/BOM handling.
- Case-insensitive uniqueness across services.
- Under 3 hours → skip auth/live AWS.

## Undo
- Remove files/dirs; `git reset` if applicable.

## Done When
- `node server.js` starts cleanly.
- `/api/costs/upload` parses CSV rows.
- Dashboard returns total spend, budget, flags for given month.
- All Jest tests pass.