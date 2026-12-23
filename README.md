# CostWatch

A small MERN app that helps teams without a dedicated DevOps engineer see where
cloud spend is over budget, spiking, or left without an owner.

## Features

- Add and delete services with a provider, team, and monthly budget
- Import monthly costs from CSV
- View spend against budget for a chosen month
- Flag **Spike** (current spend is more than 1.3 × the average of the previous
  three months), **Over budget**, and **No owner**

A spike is only flagged when all three previous months have cost data.

## Technologies

MongoDB, Mongoose, Express, React, Vite, Node.js, Jest, Supertest, and
mongodb-memory-server.

## Architecture

React dashboard → `/api` (Vite development proxy) → Express routes → Mongoose
models → MongoDB.

Flags are calculated on each dashboard request by pure functions in
`server/services/detection.js`; they are not stored.

- `client/` — React dashboard
- `server/models/`, `server/routes/`, `server/services/`, `server/tests/` —
  backend models, API, detection logic, and tests

## Setup

Requires Node.js 20.19+ or 22.12+.

Install dependencies from the repository root:

```powershell
cd server
npm install
cd ../client
npm install
```

## Run

Start each process in a separate terminal from the repository root:

```powershell
cd server
node dev-db.js
```

```powershell
cd server
node server.js
```

```powershell
cd client
npm run dev
```

Open the localhost URL printed by Vite (by default
`http://localhost:5173`). Keep `dev-db.js` running while using the app. Its
temporary database loses all data when it stops.

To use your own MongoDB, skip `dev-db.js` and set `MONGO_URI` in
`server/.env`. Do not commit `.env` files.

## Demo

Add these services, then upload [`client/demo-costs.csv`](client/demo-costs.csv):

| Name | Team | Monthly budget |
| --- | --- | ---: |
| EC2 | Platform | 18000 |
| S3 | *(leave empty)* | 5000 |
| Logs | DevOps | 3000 |

For December 2026, EC2 is flagged for a spike and over-budget spend, S3 for
missing an owner, and Logs has no flags.

## Tests

Run the backend tests:

```powershell
cd server
npm test
```

The 13 tests cover detection rules and the main API flow.

## Screenshot

![CostWatch dashboard](screenshots/costwatch-dashboard.png)

## AI development experience (Code0)

| Task | How Code0 helped | What I checked | Outcome |
| --- | --- | --- | --- |
| Backend planning | Produced a phased plan and listed edge cases | Compared it with my requirements | Found it had misread “detection” because `Plan.md` was empty |
| Plan correction | Rewrote the plan from my restated rules | Checked the file list and rules | Asked for the missing `server.js`, detection service, and tests |
| Backend generation | Wrote models, routes, detection logic, and tests | Reviewed the code and ran the tests | Code0 stopped at the free daily limit; I later fixed bugs with other AI tools |

I used other AI tools to fix the dashboard route, CSV import, a Jest and MongoDB
driver clash, and to build the React frontend.

## Known limitations

- No authentication
- No live cloud billing integration; costs are entered through CSV or the API
- Services cannot be edited from the UI
- CSV parsing does not support quoted commas
- The temporary development database loses data when stopped
